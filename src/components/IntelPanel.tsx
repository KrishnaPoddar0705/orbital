import { useEffect, useRef } from 'react'
import { animate, stagger, utils } from 'animejs'
import { companyById, layerByIndex, materialById } from '../data'
import { orbitalStore, useOrbital } from '../state/orbitalStore'
import { prefersReducedMotion } from '../animation/constants'
import { Frame } from './chrome/Frame'

/** Right-side intelligence panel: narrative, metrics, operators for the active layer */
export function IntelPanel() {
  const { activeLayer } = useOrbital()
  const layer = layerByIndex.get(activeLayer)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!layer || !bodyRef.current || prefersReducedMotion()) return
    const rows = bodyRef.current.querySelectorAll('.intel-row')
    utils.set(rows, { opacity: 0, translateY: 10 })
    const anim = animate(rows, {
      opacity: [0, 1],
      translateY: [10, 0],
      duration: 800,
      ease: 'outExpo',
      delay: stagger(45),
    })
    return () => {
      anim.revert()
    }
  }, [activeLayer, layer])

  return (
    <aside
      className={`pointer-events-auto w-[340px] transition-opacity duration-700 ${
        layer ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!layer}
    >
      {layer && (
        <Frame className="max-h-[78vh] overflow-y-auto p-5">
          <div ref={bodyRef} key={layer.id}>
            <div className="intel-row flex items-baseline justify-between">
              <span className="micro-index">{String(layer.index).padStart(2, '0')} / 08</span>
              <span className="micro-label">INTEL</span>
            </div>
            <h2 className="intel-row display-head mt-2 text-[19px] leading-tight text-ink">{layer.name}</h2>
            <p className="intel-row micro-label mt-1 normal-case tracking-[0.06em] text-accent-dim" style={{ color: 'var(--accent-dim)' }}>
              {layer.tagline}
            </p>
            <p className="intel-row mt-4 text-[11.5px] leading-[1.75] text-ink-dim">{layer.narrative}</p>

            <div className="intel-row mt-5 border-t border-line pt-3">
              <span className="micro-label">KEY FIGURES</span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {layer.metrics.map((m) => (
                  <div key={m.label} className="border border-line px-2 py-2">
                    <div className="font-mono text-[15px] text-ink">
                      {m.value}
                      <span className="ml-[2px] text-[9px] text-ink-faint">{m.unit}</span>
                    </div>
                    <div className="mt-1 text-[8px] uppercase tracking-[0.12em] text-ink-faint">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {layer.materialIds && layer.materialIds.length > 0 && (
              <div className="intel-row mt-4">
                <span className="micro-label">MATERIALS</span>
                <div className="mt-2 flex flex-wrap gap-1">
                  {layer.materialIds.map((id) => {
                    const m = materialById.get(id)
                    return m ? (
                      <span key={id} className="border border-line px-[6px] py-[3px] text-[9px] uppercase tracking-[0.1em] text-ink-dim">
                        {m.name}
                      </span>
                    ) : null
                  })}
                </div>
              </div>
            )}

            <div className="intel-row mt-4">
              <span className="micro-label">OPERATORS</span>
              <div className="mt-2 flex flex-wrap gap-1">
                {layer.companyIds.map((id) => {
                  const c = companyById.get(id)
                  return c ? (
                    <button
                      key={id}
                      type="button"
                      onClick={() => orbitalStore.set({ overlayCompanyId: id })}
                      className="border border-line px-[7px] py-[4px] text-[9.5px] uppercase tracking-[0.1em] text-ink-dim transition-colors hover:border-accent hover:text-ink"
                    >
                      {c.name}
                      {c.ticker && <span className="ml-1 text-accent" style={{ color: 'var(--accent)' }}>{c.ticker}</span>}
                    </button>
                  ) : null
                })}
              </div>
            </div>
          </div>
        </Frame>
      )}
    </aside>
  )
}
