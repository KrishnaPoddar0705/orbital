import { componentById, companyById, materialById } from '../data'
import { orbitalStore, useOrbital } from '../state/orbitalStore'
import { Frame } from './chrome/Frame'

/** Bottom-left component inspector: hover = ident line, click = full intel card */
export function InspectorCard() {
  const { hoveredPart, selectedPart } = useOrbital()
  const focusId = selectedPart ?? hoveredPart
  const comp = focusId ? componentById.get(focusId) : undefined
  const expanded = Boolean(selectedPart && comp)

  return (
    <div
      className={`pointer-events-auto w-[320px] transition-opacity duration-300 ${
        comp ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!comp}
    >
      {comp && (
        <Frame className="p-4">
          <div className="flex items-baseline justify-between">
            <span className="micro-index">{comp.index}</span>
            <span className="micro-label">{expanded ? 'COMPONENT FILE' : 'HOVER — CLICK TO PIN'}</span>
          </div>
          <h3 className="display-head mt-1 text-[15px] text-ink">{comp.name}</h3>

          {expanded && (
            <>
              <p className="mt-3 text-[11px] leading-[1.7] text-ink-dim">{comp.description}</p>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3">
                {comp.stats.map((s) => (
                  <div key={s.label}>
                    <div className="font-mono text-[11.5px] text-ink">{s.value}</div>
                    <div className="mt-[2px] text-[8px] uppercase tracking-[0.12em] text-ink-faint">{s.label}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 border-t border-line pt-2">
                <span className="micro-label">BILL OF MATERIALS</span>
                <div className="mt-1 text-[10px] leading-relaxed text-ink-dim">
                  {comp.materials.map((id) => materialById.get(id)?.name).filter(Boolean).join(' · ')}
                </div>
              </div>
              <div className="mt-2">
                <span className="micro-label">KEY SUPPLIERS</span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {comp.keySuppliers.map((id) => {
                    const c = companyById.get(id)
                    return c ? (
                      <button
                        key={id}
                        type="button"
                        onClick={() => orbitalStore.set({ overlayCompanyId: id })}
                        className="border border-line px-[6px] py-[3px] text-[9px] uppercase tracking-[0.1em] text-ink-dim transition-colors hover:border-accent hover:text-ink"
                      >
                        {c.name}
                      </button>
                    ) : null
                  })}
                </div>
              </div>
              <button
                type="button"
                onClick={() => orbitalStore.set({ selectedPart: null })}
                className="micro-label mt-3 border border-line px-2 py-1 transition-colors hover:border-accent hover:text-ink"
              >
                CLOSE FILE
              </button>
            </>
          )}
        </Frame>
      )}
    </div>
  )
}
