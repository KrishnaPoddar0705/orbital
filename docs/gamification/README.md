# ORBITAL Gamification Brainstorm — Deliverables

Design documentation for gamifying ORBITAL into a dual-mode (Student / Investor), AI-native learning experience. **Paper only — no implementation in this folder.**

## Documents

| # | Document | Description |
|---|----------|-------------|
| 1 | [Objectives Grid](./01-objectives-grid.md) | 8 layers × student recall + investor judgment objectives |
| 2 | [Mechanic Scoring](./02-mechanic-scoring.md) | Impact vs effort matrix; crawl/walk/run phasing |
| 3 | [Retrieval Inversion Spec](./03-retrieval-inversion-spec.md) | Predict-then-reveal design for IntelPanel + InspectorCard |
| 4 | [Dual-Mode Spec](./04-dual-mode-spec.md) | Student vs Investor paths, state model, wireflows |
| 5 | [AI Tutor Spec](./05-ai-tutor-spec.md) | Socratic tutor, adaptive Qs, explain-back, thesis sparring |
| 6 | [Metrics Plan](./06-metrics-plan.md) | Pre/post deltas, retention, calibration, A/B design |

## Implementation Phasing

```
CRAWL (prove learning lift)
├── Predict-then-reveal gates
├── Per-layer cleared state on LayerRail
├── Market sizing ladder prompts
└── Confidence calibration

WALK (depth + retention)
├── Bottleneck hunt on ValueChainMap
├── Component teardown challenges
├── Company dossier collection
├── Spaced repetition queue
└── Student/Investor path toggle

RUN (AI-era education)
├── AI Socratic tutor panel
├── Adaptive question generation
├── Explain-it-back grading
├── Investor thesis sparring
└── Learning analytics dashboard
```

## Key Insight

ORBITAL already has a progression spine (8 layers) and rich static data. Gamification adds **goals, feedback, and stakes** via retrieval practice — not new content. The highest-leverage change is inverting passive reveal into predict-then-reveal.

## Related Source Files

- [`src/data/layers.json`](../../src/data/layers.json) — 8 stack layers
- [`src/data/valueChain.json`](../../src/data/valueChain.json) — 19 nodes, bottlenecks
- [`src/data/companies.json`](../../src/data/companies.json) — ~30 operators
- [`src/data/components.json`](../../src/data/components.json) — 12 satellite subsystems
- [`src/state/orbitalStore.ts`](../../src/state/orbitalStore.ts) — current global state
- [`src/components/IntelPanel.tsx`](../../src/components/IntelPanel.tsx) — primary reveal surface
- [`src/components/InspectorCard.tsx`](../../src/components/InspectorCard.tsx) — component reveal surface
