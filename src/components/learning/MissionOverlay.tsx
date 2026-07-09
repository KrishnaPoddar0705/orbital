import { Frame } from '../chrome/Frame'
import { orbitalStore, useOrbital } from '../../state/orbitalStore'

/** Mission-framed opening — no path selector, wonder first */
export function MissionOverlay() {
  const { missionStarted, bootDone, finalMissionCards } = useOrbital()
  if (!bootDone || missionStarted) return null

  const progress = finalMissionCards.length

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] backdrop-blur-sm">
      <Frame className="mx-4 w-full max-w-md p-8">
        <span className="micro-label">ORBITAL // YOUR MISSION</span>
        <h2 className="display-head mt-4 text-[22px] leading-tight text-ink">
          Deconstruct a satellite and prove you understand the space economy.
        </h2>
        <p className="mt-4 text-[12px] leading-[1.75] text-ink-dim">
          Reverse-engineer it from raw materials to billion-dollar companies — one layer at a time.
        </p>
        <div className="mt-6 border border-line p-4">
          <span className="micro-label">FINAL MISSION</span>
          <p className="mt-2 text-[11px] text-ink-dim">Defend the Space Stack</p>
          <div className="mt-3 flex items-center gap-3">
            <div className="h-1 flex-1 bg-[var(--line)]">
              <div className="h-full bg-accent transition-all" style={{ width: `${(progress / 8) * 100}%`, background: 'var(--accent)' }} />
            </div>
            <span className="micro-index tabular-nums">{progress}/8</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => orbitalStore.startMission()}
          className="micro-label mt-8 w-full border border-accent px-4 py-3 text-ink transition-colors hover:bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]"
          style={{ borderColor: 'var(--accent)' }}
        >
          BEGIN DECONSTRUCTION
        </button>
      </Frame>
    </div>
  )
}
