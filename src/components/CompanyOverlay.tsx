import { useEffect, useRef } from 'react'
import { animate, utils } from 'animejs'
import { companyById, layerById } from '../data'
import { orbitalStore, useOrbital } from '../state/orbitalStore'
import { prefersReducedMotion } from '../animation/constants'
import { Frame } from './chrome/Frame'

/** Full-screen graphite sheet with a company dossier */
export function CompanyOverlay() {
  const { overlayCompanyId } = useOrbital()
  const company = overlayCompanyId ? companyById.get(overlayCompanyId) : undefined
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!company) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') orbitalStore.set({ overlayCompanyId: null })
    }
    window.addEventListener('keydown', onKey)
    if (panelRef.current && !prefersReducedMotion()) {
      utils.set(panelRef.current, { opacity: 0, translateY: 26 })
      animate(panelRef.current, { opacity: [0, 1], translateY: [26, 0], duration: 650, ease: 'outExpo' })
    }
    return () => window.removeEventListener('keydown', onKey)
  }, [company])

  if (!company) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[3px]"
      onClick={() => orbitalStore.set({ overlayCompanyId: null })}
      role="dialog"
      aria-modal="true"
      aria-label={`${company.name} dossier`}
    >
      <div ref={panelRef} onClick={(e) => e.stopPropagation()} className="w-[520px] max-w-[92vw]">
        <Frame className="p-6">
          <div className="flex items-baseline justify-between">
            <span className="micro-label">COMPANY DOSSIER</span>
            <button
              type="button"
              onClick={() => orbitalStore.set({ overlayCompanyId: null })}
              className="micro-label border border-line px-2 py-[3px] transition-colors hover:border-accent hover:text-ink"
            >
              ESC / CLOSE
            </button>
          </div>
          <h2 className="display-head mt-3 text-[26px] text-ink">
            {company.name}
            {company.ticker && (
              <span className="ml-3 align-middle font-mono text-[12px] tracking-[0.15em]" style={{ color: 'var(--accent)' }}>
                {company.ticker}
              </span>
            )}
          </h2>
          <div className="mt-2 flex gap-5">
            <span className="micro-label">HQ · {company.hq}</span>
            <span className="micro-label">EST · {company.founded}</span>
          </div>
          <p className="mt-4 text-[12px] leading-[1.75] text-ink-dim">{company.blurb}</p>
          <div className="mt-4 border-t border-line pt-3">
            <span className="micro-label">FLAGSHIP</span>
            <div className="mt-1 font-mono text-[13px] text-ink">{company.flagship}</div>
          </div>
          <div className="mt-3">
            <span className="micro-label">STACK POSITION</span>
            <div className="mt-2 flex flex-wrap gap-1">
              {company.segments.map((seg) => {
                const layer = layerById.get(seg)
                return layer ? (
                  <span key={seg} className="border border-line px-[7px] py-[3px] text-[9px] uppercase tracking-[0.1em] text-ink-dim">
                    {String(layer.index).padStart(2, '0')} {layer.name}
                  </span>
                ) : null
              })}
            </div>
          </div>
        </Frame>
      </div>
    </div>
  )
}
