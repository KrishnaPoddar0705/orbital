import type { FormEvent } from 'react'
import type { LayerLoop } from '../../data/learningTypes'
import { Frame } from '../chrome/Frame'
import { orbitalStore } from '../../state/orbitalStore'

export function PredictionGate({
  layerIndex,
  loop,
  onSelect,
}: {
  layerIndex: number
  loop: LayerLoop
  onSelect: (answer: string) => void
}) {
  return (
    <div>
      <span className="micro-label">YOUR BET · LAYER {String(layerIndex).padStart(2, '0')}</span>
      <p className="mt-2 text-[11px] italic text-accent-dim" style={{ color: 'var(--accent-dim)' }}>
        {loop.investigationTitle}
      </p>
      <p className="mt-4 text-[12.5px] leading-[1.6] text-ink">{loop.predict.prompt}</p>
      <div className="mt-5 flex flex-col gap-2">
        {loop.predict.options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => {
              onSelect(opt)
              orbitalStore.selectPredictAnswer(layerIndex, opt, opt === loop.predict.correct)
            }}
            className="border border-line px-3 py-[10px] text-left text-[11px] uppercase tracking-[0.08em] text-ink-dim transition-colors hover:border-accent hover:text-ink"
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  )
}

export function ConfidenceCheck({
  layerIndex,
  onSubmit,
}: {
  layerIndex: number
  onSubmit: (c: 1 | 2 | 3 | 4 | 5) => void
}) {
  const levels = [1, 2, 3, 4, 5] as const
  return (
    <div className="mt-4 border-t border-line pt-4">
      <span className="micro-label">HOW SURE ARE YOU?</span>
      <div className="mt-3 flex gap-2">
        {levels.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => {
              onSubmit(n)
              orbitalStore.submitConfidence(layerIndex, n)
            }}
            className="flex h-9 w-9 items-center justify-center border border-line text-[11px] text-ink-dim transition-colors hover:border-accent hover:text-ink"
          >
            {n}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[9px] text-ink-faint">1 = guessing · 5 = certain</p>
    </div>
  )
}

export function DeltaStrip({
  loop,
  userAnswer,
  correct,
}: {
  loop: LayerLoop
  userAnswer: string
  correct: boolean
}) {
  const teaching = correct ? loop.delta.right : loop.delta.wrong
  return (
    <div className="mb-4 border border-line bg-[color-mix(in_srgb,var(--surface)_60%,transparent)] p-3">
      <span className="micro-label">{correct ? 'ALIGNED' : 'THE MENTAL MODEL'}</span>
      {!correct && (
        <p className="mt-2 text-[10px] text-ink-faint">
          You thought: <span className="text-ink-dim">{userAnswer}</span>
        </p>
      )}
      <p className="mt-2 text-[11px] leading-[1.65] text-ink">{teaching}</p>
    </div>
  )
}

export function TruthBomb({ text }: { text: string }) {
  return (
    <div className="my-4 border border-accent px-3 py-3" style={{ borderColor: 'var(--accent-dim)' }}>
      <span className="micro-label" style={{ color: 'var(--accent)' }}>TRUTH BOMB</span>
      <p className="mt-2 text-[12px] font-medium leading-snug text-ink">&ldquo;{text}&rdquo;</p>
      <p className="mt-2 text-[9px] text-ink-faint">— saved to Final Mission map</p>
    </div>
  )
}

export function ProveStep({
  layerIndex,
  loop,
}: {
  layerIndex: number
  loop: LayerLoop
}) {
  return <ProveForm layerIndex={layerIndex} loop={loop} />
}

function ProveForm({ layerIndex, loop }: { layerIndex: number; loop: LayerLoop }) {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const text = String(fd.get('prove') ?? '').trim()
    if (!text) return
    orbitalStore.submitProve(layerIndex, text)
  }

  return (
    <div className="border-t border-line pt-4">
      <span className="micro-label">PROVE IT</span>
      <p className="mt-2 text-[11px] text-ink-dim">{loop.provePrompt}</p>
      <form onSubmit={handleSubmit} className="mt-3">
      <textarea
        name="prove"
        rows={2}
        required
        placeholder="One sentence..."
        className="w-full resize-none border border-line bg-transparent p-2 text-[11px] text-ink outline-none focus:border-accent"
      />
      <button
        type="submit"
        className="micro-label mt-2 border border-line px-3 py-[6px] transition-colors hover:border-accent hover:text-ink"
      >
        COMMIT ANSWER
      </button>
      </form>
    </div>
  )
}

export function ModelAnswerReveal({
  layerIndex,
  loop,
  userText,
}: {
  layerIndex: number
  loop: LayerLoop
  userText?: string
}) {
  return (
    <div className="border-t border-line pt-4">
      {userText && (
        <p className="text-[10px] text-ink-dim">
          <span className="text-ink-faint">YOU · </span>
          {userText}
        </p>
      )}
      <p className="mt-3 text-[11px] leading-relaxed text-ink">
        <span className="micro-label mr-2">MODEL</span>
        {loop.modelAnswer}
      </p>
      <button
        type="button"
        onClick={() => orbitalStore.clearLayer(layerIndex)}
        className="micro-label mt-4 w-full border border-accent px-3 py-[8px] text-ink transition-colors hover:bg-[color-mix(in_srgb,var(--accent)_10%,transparent)]"
        style={{ borderColor: 'var(--accent)' }}
      >
        LAYER CLEARED →
      </button>
    </div>
  )
}

export function LayerLockedMessage({ layerIndex }: { layerIndex: number }) {
  return (
    <Frame className="p-5">
      <span className="micro-index">{String(layerIndex).padStart(2, '0')} / 08</span>
      <p className="mt-4 text-[11px] leading-relaxed text-ink-dim">
        Layer locked. Clear the previous layer to unlock this stage of the investigation.
      </p>
    </Frame>
  )
}
