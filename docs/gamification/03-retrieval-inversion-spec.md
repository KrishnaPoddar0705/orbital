# Retrieval Inversion Spec

**Purpose:** Design the **predict-then-reveal** pattern that inverts ORBITAL's current passive-reveal UX into active retrieval practice — the single highest-leverage gamification change.

**Core principle:** The user must *predict, recall, or decide* BEFORE information is revealed. Reveal + explain the delta.

**Affected surfaces:**
- [`IntelPanel.tsx`](../../src/components/IntelPanel.tsx) — layer narrative, metrics, operators
- [`InspectorCard.tsx`](../../src/components/InspectorCard.tsx) — component description, stats, BOM

---

## Current vs Proposed Flow

### Current (passive reveal)

```mermaid
sequenceDiagram
    participant User
    participant Scroll as ScrollDriver
    participant Panel as IntelPanel

    User->>Scroll: scroll to layer N
    Scroll->>Panel: activeLayer = N
    Panel->>User: reveal narrative + metrics + operators
```

**Problem:** User reads → feels informed → forgets. Zero retrieval practice.

### Proposed (retrieval gate)

```mermaid
sequenceDiagram
    participant User
    participant Scroll as ScrollDriver
    participant Gate as RetrievalGate
    participant Panel as IntelPanel
    participant Store as orbitalStore

    User->>Scroll: scroll to layer N
    Scroll->>Gate: activeLayer = N, layerProgress[N] != cleared
    Gate->>User: show 1-2 prediction prompts
    User->>Gate: submit answer + confidence
    Gate->>Store: record attempt, compare to truth
    Gate->>Panel: unlock reveal + delta explanation
    Panel->>User: narrative + metrics + "You said X, truth is Y because..."
    Gate->>Store: if pass threshold, layerProgress[N] = cleared
```

---

## IntelPanel Retrieval Gates

When `activeLayer` changes and the layer is not yet `cleared`, show a **RetrievalGate overlay** instead of the full Intel Panel content.

### Gate types (rotate per layer)

| Gate type | Example prompt | Truth source | Student framing | Investor framing |
|-----------|---------------|--------------|-----------------|------------------|
| **Binary compare** | "Is the launch market larger or smaller than ground segment?" | Layer metrics | "Which is bigger?" | "Where does margin pool?" |
| **Numeric bracket** | "F9 cost to LEO: closer to $500/kg, $2,700/kg, or $27,000/kg?" | `layers.json` metrics | "Pick the right order of magnitude" | "What's the unit economics?" |
| **Bottleneck pick** | "Biggest constraint at this layer: supply, integration, or demand?" | `valueChain.json` bottleneck | "What limits progress here?" | "Where's the choke point?" |
| **Operator match** | "Which company spans launch AND spacecraft?" | `companies.json` segments | "Who does both?" | "Vertically integrated or not?" |
| **Ordering** | "Rank these 3 metrics: largest market first" | Cross-layer metrics | "Size the stack" | "Where does value concentrate?" |

### Per-layer gate assignments

| Layer | Primary gate | Secondary gate (strict mode) |
|-------|-------------|------------------------------|
| 01 Raw Materials | Bottleneck pick: "GaAs supply — concentrated or commoditized?" | Material match: pick 3 from list |
| 02 Components | Binary: "What gates schedules — launch or component lead times?" | Numeric: typical lead time 6–18 mo |
| 03 Spacecraft Systems | Binary: "Bus manufacturing — bespoke or product line shift?" | Numeric: Starlink build rate >6/day |
| 04 Launch Infra | Binary: "Launch market — profit pool or bottleneck-remover?" | Numeric bracket: F9 ~$2.7k/kg |
| 05 Ground Infra | Binary: "Ground segment larger or smaller than launch?" (~$150B vs ~$15B) | Numeric: LEO contact window 8–12 min |
| 06 Data/Services | Operator match: "Who sells answers, not images?" | Bottleneck: data exclusivity vs compute |
| 07 End Markets | Ordering: rank defense / broadband / GNSS by anchor vs growth | Numeric: global space economy $570B |
| 08 Companies | Operator match: "Most vertically integrated company?" | Binary: roll-up trend accelerating? |

### Reveal + delta UX

After submission, animate the Intel Panel content in (existing stagger animation) PLUS a **delta strip**:

```
┌─────────────────────────────────────────┐
│ ✓ CORRECT — Launch is the bottleneck-  │
│   remover, not the profit pool          │
│                                         │
│ Launch market: ~$15B/yr                 │
│ Ground segment: ~$150B/yr               │
│                                         │
│ WHY: Reusability unlocked everything    │
│ above it. Falcon 9 cut $/kg ~10×.       │
└─────────────────────────────────────────┘
```

On incorrect answer, same strip but with correction emphasis — never punitive, always explanatory.

---

## InspectorCard Retrieval Gates

Apply a lighter gate when user **clicks to pin** a component (expanded state), not on hover.

### Gate trigger

- `selectedPart` transitions from `null` → `partId`
- If `componentProgress[partId] !== 'cleared'`, show gate before full component file

### Gate types for 12 subsystems

| Component | Gate prompt | Truth |
|-----------|------------|-------|
| Spacecraft Bus | "Dry mass share of vehicle: ~5%, ~20%, or ~50%?" | 20–25% |
| Solar Array (port/stbd) | "Single most failure-prone mechanical event?" | Deployment |
| High-Gain Dish | "Every 3 dB of gain doubles..." | Throughput |
| Phased-Array Antenna | "Steering mechanism: mechanical or electronic?" | Electronic, ms-scale |
| Propulsion Module | "Electric vs chemical: which has ~10× efficiency?" | Electric |
| Payload | "Payload share of vehicle cost: ~10%, ~30–60%, ~90%?" | 30–60% |
| Reaction Wheels | "Common failure mode ending missions?" | Bearing life |
| Star Tracker | "Function: point the vehicle using..." | Stellar reference |
| Battery | "Powers vehicle during..." | Eclipse / night side |
| Radiators | "Primary function: reject..." | Waste heat |
| Avionics | "Must tolerate..." | Radiation |

### Hover behavior (unchanged)

Hover still shows ident line (name + index) without gate — low friction for exploration. Gate only on **pin/expand** to force commitment.

---

## State Additions (`orbitalStore.ts`)

```typescript
export type LayerProgress = 'locked' | 'active' | 'cleared'
export type ComponentProgress = 'unseen' | 'gated' | 'cleared'

export interface RetrievalAttempt {
  layerIndex: number
  gateType: string
  userAnswer: string
  correct: boolean
  confidence: 1 | 2 | 3 | 4 | 5
  timestamp: number
}

export interface OrbitalState {
  // ... existing fields ...
  layerProgress: Record<number, LayerProgress>
  componentProgress: Record<SatPartId, ComponentProgress>
  retrievalAttempts: RetrievalAttempt[]
  learningMode: 'explore' | 'learn'  // explore = no gates, learn = gates active
}
```

**Defaults:**
- `learningMode: 'learn'` for first visit; toggle in header
- Layer 1 starts `active`; layers 2–8 start `locked` (strict) or all `active` (free explore)
- `retrievalAttempts` persisted to `localStorage` for spaced repetition (walk phase)

---

## Component Architecture

```
src/
├── components/
│   ├── IntelPanel.tsx          # renders RetrievalGate OR full content
│   ├── InspectorCard.tsx       # gate on expand
│   └── learning/
│       ├── RetrievalGate.tsx   # shared gate UI (prompt, options, confidence)
│       ├── DeltaStrip.tsx      # post-answer explanation
│       └── LayerProgressBadge.tsx  # rail checkmarks
├── data/
│   └── retrievalGates.json     # gate definitions per layer + component
└── state/
    └── orbitalStore.ts         # extended state
```

### `retrievalGates.json` shape

```json
{
  "layers": {
    "4": {
      "primary": {
        "type": "binary",
        "prompt": {
          "student": "Is launch the profit pool or the bottleneck-remover?",
          "investor": "Where does margin actually pool in the launch layer?"
        },
        "options": ["Profit pool", "Bottleneck-remover"],
        "correct": "Bottleneck-remover",
        "delta": "Launch is ~$15B/yr — small relative to the ~$150B ground segment and $570B total space economy it unlocks."
      }
    }
  },
  "components": {
    "sat-propulsion": {
      "type": "binary",
      "prompt": "Electric vs chemical propulsion: which has ~10× efficiency?",
      "options": ["Electric", "Chemical"],
      "correct": "Electric",
      "delta": "Hall-effect thrusters trade thrust for ISP; chemical remains for high-thrust maneuvers."
    }
  }
}
```

Prompts keyed by `path: 'student' | 'investor'` for dual-mode (see [`04-dual-mode-spec.md`](./04-dual-mode-spec.md)).

---

## Pass / Fail Threshold

| Mode | Pass criteria | On fail |
|------|--------------|---------|
| **Explore** | N/A — no gates | — |
| **Learn (lenient)** | Any attempt clears layer; delta always shown | Encourage retry; no lockout |
| **Learn (strict)** | Correct on primary gate OR correct on retry | Layer stays `active`; spaced repeat on return |

**Recommendation:** Start lenient. Strict mode is a walk-phase addition once question bank is validated.

---

## Accessibility & Reduced Motion

- Gate UI is form-based (buttons, not timed)
- Respects `prefersReducedMotion()` — skip gate entrance animation
- Screen reader: gate prompt announced before panel content
- "Skip gate" available in explore mode only

---

## Success Criteria for Crawl Phase

| Metric | Target |
|--------|--------|
| Gate completion rate | >80% of users who reach layer N complete gate |
| Correct rate (first attempt) | 40–60% (too easy = no learning; too hard = frustration) |
| Time-on-delta-strip | >3s average (user reads correction) |
| Layer clear rate | >70% complete all 8 layers in one session |
