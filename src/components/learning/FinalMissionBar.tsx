import { orbitalStore, useOrbital } from '../../state/orbitalStore'

/** Persistent Final Mission progress — visible from session start */
export function FinalMissionBar() {
  const { missionStarted, finalMissionCards, capstoneComplete } = useOrbital()
  if (!missionStarted) return null

  const n = finalMissionCards.length
  const pct = (n / 8) * 100

  return (
    <div className="pointer-events-auto flex items-center gap-3">
      <button
        type="button"
        onClick={() => orbitalStore.set({ finalMissionOpen: true })}
        className="group flex items-center gap-2 border border-line px-2 py-[4px] transition-colors hover:border-accent"
        title="View Final Mission map"
      >
        <span className="micro-label text-[9px]">FINAL MISSION</span>
        <div className="h-[3px] w-16 bg-[var(--line)]">
          <div
            className="h-full transition-all duration-500"
            style={{ width: `${pct}%`, background: capstoneComplete ? 'var(--ok)' : 'var(--accent)' }}
          />
        </div>
        <span className="micro-index text-[9px] tabular-nums">{n}/8</span>
      </button>
    </div>
  )
}
