import { Frame } from '../chrome/Frame'
import { orbitalStore, useOrbital } from '../../state/orbitalStore'

/** Offer Investor Mode after Layer 2 cleared — not upfront */
export function InvestorOffer() {
  const { pathOfferShown, finalMissionCards, missionStarted } = useOrbital()
  const clearedTwo = finalMissionCards.includes(1) && finalMissionCards.includes(2)
  if (!missionStarted || pathOfferShown || !clearedTwo) return null

  return (
    <div className="pointer-events-auto fixed bottom-24 right-[3vw] z-40 max-w-xs">
      <Frame className="p-4">
        <span className="micro-label">READY FOR A HARDER TEST?</span>
        <p className="mt-2 text-[11px] leading-relaxed text-ink-dim">
          Do you want to be tested like a <strong className="text-ink">builder</strong> or an{' '}
          <strong className="text-ink">investor</strong>?
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => orbitalStore.dismissPathOffer()}
            className="micro-label border border-line px-2 py-[6px] text-left hover:border-accent"
          >
            STAY IN BUILDER MODE
          </button>
          <button
            type="button"
            onClick={() => orbitalStore.setPath('investor')}
            className="micro-label border border-accent px-2 py-[6px] text-left text-ink"
            style={{ borderColor: 'var(--accent)' }}
          >
            SWITCH TO INVESTOR MODE
          </button>
        </div>
      </Frame>
    </div>
  )
}
