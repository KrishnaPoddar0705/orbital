import { layerLoopByIndex } from '../../data'
import { Frame } from '../chrome/Frame'
import { orbitalStore, useOrbital } from '../../state/orbitalStore'

/** Full value-chain map assembled from cleared layers */
export function FinalMissionMap() {
  const { finalMissionOpen, finalMissionCards, capstoneComplete, path, proveAttempts } = useOrbital()
  if (!finalMissionOpen) return null

  const cards = [...finalMissionCards].sort((a, b) => a - b)

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[color-mix(in_srgb,var(--bg)_90%,transparent)] backdrop-blur-sm">
      <Frame className="mx-4 flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden">
        <div className="flex items-baseline justify-between border-b border-line p-5">
          <div>
            <span className="micro-label">FINAL MISSION</span>
            <h2 className="display-head mt-1 text-[17px] text-ink">Defend the Space Stack</h2>
            <p className="mt-1 text-[10px] text-ink-dim">
              {capstoneComplete
                ? path === 'investor'
                  ? 'Build a 3-company portfolio and defend where value concentrates.'
                  : 'Draw the value chain from mine → customer. One bottleneck per stage.'
                : `${cards.length}/8 layers mastered — keep going.`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => orbitalStore.set({ finalMissionOpen: false })}
            className="micro-label border border-line px-2 py-1 hover:border-accent"
          >
            CLOSE
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {cards.length === 0 ? (
            <p className="text-[11px] text-ink-faint">Clear layers to add cards to your mission map.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {cards.map((idx) => {
                const loop = layerLoopByIndex.get(idx)
                const prove = proveAttempts.filter((p) => p.layerIndex === idx).at(-1)
                if (!loop) return null
                return (
                  <div key={idx} className="border border-line p-3">
                    <div className="flex items-baseline justify-between">
                      <span className="micro-index">{String(idx).padStart(2, '0')}</span>
                      <span className="text-[9px] uppercase tracking-[0.1em] text-ink-faint">{loop.finalMissionCard.label}</span>
                    </div>
                    <p className="mt-1 text-[10px] italic text-accent" style={{ color: 'var(--accent-dim)' }}>
                      &ldquo;{loop.truth}&rdquo;
                    </p>
                    <p className="mt-2 text-[10px] leading-relaxed text-ink-dim">
                      <span className="text-ink-faint">BOTTLENECK · </span>
                      {loop.finalMissionCard.bottleneck}
                    </p>
                    {prove && (
                      <p className="mt-2 border-t border-line pt-2 text-[10px] leading-relaxed text-ink-dim">
                        <span className="text-ink-faint">YOUR PROVE · </span>
                        {prove.userText}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          )}
          {capstoneComplete && (
            <div className="mt-5 border border-accent p-4" style={{ borderColor: 'var(--accent)' }}>
              <span className="micro-label" style={{ color: 'var(--accent)' }}>MISSION COMPLETE</span>
              <p className="mt-2 text-[11px] leading-relaxed text-ink">
                {path === 'investor'
                  ? 'You have the evidence base to build a 3-company portfolio thesis. Pick names that span the stack and defend where margin pools.'
                  : 'You can now draw the full orbital value chain — mine, component, satellite, launch, ground, data, customer — with a bottleneck at every stage.'}
              </p>
            </div>
          )}
        </div>
      </Frame>
    </div>
  )
}
