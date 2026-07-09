import { useEffect, useRef, useState } from 'react'
import { createScope, engine, type Scope, type ScrollObserver, type Timeline } from 'animejs'

// hidden tabs get no rAF; let time accrue so animations settle (not freeze) on return
engine.pauseOnDocumentHidden = false
import { buildMasterTimeline } from './animation/masterTimeline'
import { createScrollDriver, scrollToLayer } from './animation/scrollDriver'
import { createClickDriver } from './animation/clickDriver'
import { runBootSequence } from './animation/bootSequence'
import { layerByIndex } from './data'
import { orbitalStore, useOrbital, type Mode } from './state/orbitalStore'
import { HeroCopy } from './components/HeroCopy'
import { SatelliteScene3D } from './three/SatelliteScene3D'
import { POSES } from './three/poses'
import { BlueprintSection } from './components/BlueprintSection'
import { LayerRail } from './components/LayerRail'
import { IntelPanel } from './components/IntelPanel'
import { InspectorCard } from './components/InspectorCard'
import { CompanyOverlay } from './components/CompanyOverlay'
import { ValueChainMap } from './components/ValueChainMap'

function UtcClock() {
  const [now, setNow] = useState('')
  useEffect(() => {
    const tick = () => setNow(new Date().toISOString().slice(11, 19))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return <span className="micro-label tabular-nums">{now} UTC</span>
}

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null)
  const scopeRef = useRef<Scope | null>(null)
  const tlRef = useRef<Timeline | null>(null)
  const scrollObsRef = useRef<ScrollObserver | null>(null)
  const clickDrvRef = useRef<ReturnType<typeof createClickDriver> | null>(null)
  const { mode, bootDone, activeLayer } = useOrbital()
  const activeLayerData = layerByIndex.get(activeLayer)
  // dev-only isolated view for verifying the paper blueprint: /?blueprint
  const bpOnly = import.meta.env.DEV && new URLSearchParams(window.location.search).has('blueprint')

  useEffect(() => {
    if (bpOnly) return
    // start assembled at the top before the scroll observer reads any position
    window.scrollTo(0, 0)
    const scope = createScope({ root: rootRef }).add(() => {
      // the master timeline must be built AFTER boot: boot tweens the same
      // POSES properties, and anime's replace-composition would cancel the
      // timeline's overlapping tweens if it existed first
      runBootSequence(() => {
        // defer out of the engine tick: building tweens inside onComplete
        // races the boot timeline's final render on the shared POSES targets
        setTimeout(() => {
          const tl = buildMasterTimeline()
          tlRef.current = tl
          scrollObsRef.current = createScrollDriver(tl)
          orbitalStore.set({ bootDone: true })
          if (import.meta.env.DEV) {
            ;(window as unknown as Record<string, unknown>).__orbital = { store: orbitalStore, tl, POSES }
          }
        }, 0)
      })
    })
    scopeRef.current = scope
    return () => {
      clickDrvRef.current?.destroy()
      clickDrvRef.current = null
      scrollObsRef.current?.revert()
      scrollObsRef.current = null
      tlRef.current?.revert()
      tlRef.current = null
      scope.revert()
    }
  }, [])

  // scroll is locked until boot completes, and always locked in dock mode
  useEffect(() => {
    document.documentElement.style.overflow = bootDone && mode === 'cinematic' ? '' : 'hidden'
  }, [bootDone, mode])

  const selectLayer = (i: number) => {
    const tl = tlRef.current
    if (!tl) return
    orbitalStore.set({ activeLayer: i }) // optimistic: rail responds instantly
    if (orbitalStore.get().mode === 'cinematic') {
      scrollToLayer(tl, i)
    } else {
      clickDrvRef.current?.goTo(i)
    }
  }

  const setMode = (next: Mode) => {
    const tl = tlRef.current
    if (!tl || next === orbitalStore.get().mode) return
    if (next === 'docked') {
      // hand the timeline from scroll to the proxy-seek driver
      scrollObsRef.current?.revert()
      scrollObsRef.current = null
      window.scrollTo(0, 0) // park the page so in-flow sections can't cover the console
      clickDrvRef.current = createClickDriver(tl)
    } else {
      clickDrvRef.current?.destroy()
      clickDrvRef.current = null
      // restore the scroll position matching current timeline time, then re-link
      const track = document.querySelector<HTMLElement>('.narrative-track')
      if (track) {
        const scrollable = track.offsetHeight - window.innerHeight
        window.scrollTo(0, (tl.currentTime / tl.duration) * scrollable)
      }
      scrollObsRef.current = createScrollDriver(tl)
    }
    orbitalStore.set({ mode: next })
  }

  if (bpOnly) {
    return (
      <div ref={rootRef}>
        <BlueprintSection />
      </div>
    )
  }

  return (
    <div ref={rootRef} className="relative">
      {/* ---------- fixed stage ---------- */}
      <div className="pointer-events-none fixed inset-0 z-10">
        <div className="blueprint-grid absolute inset-0" />
        <HeroCopy />
        <div className="absolute inset-0 flex items-center justify-between px-[3vw]">
          <LayerRail onSelect={selectLayer} />
          <div className="stage-glow relative mx-2 h-[88vh] flex-1 self-center">
            <SatelliteScene3D />
          </div>
          <IntelPanel />
        </div>
        <div className="absolute bottom-16 left-[3vw]">
          <InspectorCard />
        </div>
      </div>

      {/* ---------- top chrome ---------- */}
      <header className="fixed inset-x-0 top-0 z-30 px-[3vw] pt-4">
        <div className="flex items-baseline justify-between pb-3">
          <span className="micro-label text-ink">
            ORBITAL <span className="text-ink-faint">// SPACE-SECTOR INTELLIGENCE — V1.0</span>
          </span>
          <div className="pointer-events-auto flex items-center gap-5">
            <UtcClock />
            <button
              type="button"
              onClick={() => setMode(mode === 'cinematic' ? 'docked' : 'cinematic')}
              className={`micro-label border px-3 py-[5px] transition-colors ${
                mode === 'docked'
                  ? 'border-accent text-ink'
                  : 'border-line hover:border-line-strong hover:text-ink-dim'
              }`}
            >
              {mode === 'docked' ? '◉ DOCKED — UNDOCK' : '○ DOCK CONSOLE'}
            </button>
          </div>
        </div>
        <div className="chrome-rule h-px origin-left bg-[var(--line-strong)]" />
      </header>

      {/* ---------- bottom chrome ---------- */}
      <footer className="fixed inset-x-0 bottom-0 z-30 px-[3vw] pb-4">
        <div className="chrome-rule h-px origin-right bg-[var(--line-strong)]" />
        <div className="flex items-baseline justify-between pt-3">
          <span className="micro-label">
            STACK {String(activeLayer).padStart(2, '0')}/08
            {activeLayerData && <span className="ml-2 text-ink-dim">· {activeLayerData.name}</span>}
            {!activeLayerData && <span className="ml-2 text-ink-faint">· ASSEMBLY REFERENCE</span>}
          </span>
          {mode === 'cinematic' && activeLayer === 0 && (
            <span className="scroll-hint micro-label" style={{ color: 'var(--accent)' }}>
              SCROLL TO DECONSTRUCT ↓
            </span>
          )}
          <span className="micro-label">DATA · CURATED 2026-07</span>
        </div>
      </footer>

      {/* ---------- scroll narrative track (invisible; provides scroll length) ---------- */}
      <div className="narrative-track relative z-0" style={{ height: '760vh' }} />

      {/* ---------- post-narrative sections ---------- */}
      <BlueprintSection />
      <ValueChainMap />

      <CompanyOverlay />
      <div className="vignette" />
      <div className="grain" />
    </div>
  )
}
