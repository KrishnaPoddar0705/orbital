# Dual-Mode Spec: Student vs Investor Path

**Purpose:** One shared data graph, two win conditions. Same JSON content ([`layers.json`](../../src/data/layers.json), [`valueChain.json`](../../src/data/valueChain.json), [`companies.json`](../../src/data/companies.json)), different prompts, scoring, and capstone challenges.

---

## Design Principle

```mermaid
flowchart TB
    subgraph shared [Shared Content Graph]
        Layers[layers.json]
        VC[valueChain.json]
        Cos[companies.json]
        Comps[components.json]
    end

    subgraph pathSelect [Path Selection]
        Toggle["path: student | investor"]
    end

    subgraph student [Student Path]
        SWin["Win = mastery + retention"]
        SMech["Retrieval quizzes, skill tree, explain-back"]
        SMetric["Pre/post delta, layers mastered"]
    end

    subgraph investor [Investor Path]
        IWin["Win = thesis quality + decision confidence"]
        IMech["Bottleneck hunt, portfolio builder, thesis spar"]
        IMetric["Thesis defensibility, calibration score"]
    end

    shared --> pathSelect
    pathSelect --> student
    pathSelect --> investor
```

---

## Path Selection UX

### Entry point (first visit)

After boot sequence completes, show a **path selector** overlay:

```
┌──────────────────────────────────────────────────────┐
│  ORBITAL // SELECT YOUR MISSION                      │
│                                                      │
│  ┌─────────────────────┐  ┌─────────────────────┐   │
│  │  STUDENT            │  │  INVESTOR           │   │
│  │  Master the stack   │  │  Build a thesis     │   │
│  │  Recall · Explain   │  │  Judge · Decide     │   │
│  │  Retention focus    │  │  Margin-pool focus  │   │
│  └─────────────────────┘  └─────────────────────┘   │
│                                                      │
│  Switch anytime from header                          │
└──────────────────────────────────────────────────────┘
```

### Persistent toggle

Header adds path indicator next to existing mode toggle (`cinematic` / `docked`):

```
ORBITAL // SPACE-SECTOR INTELLIGENCE    [STUDENT ▾]  [CINEMATIC ▾]  UTC 02:14:33
```

Path change mid-session: prompts reframe immediately; progress is **path-specific** (same layer can be cleared on both paths independently).

---

## Win Conditions

| Dimension | Student Path | Investor Path |
|-----------|-------------|---------------|
| **Primary win** | Mastery — can explain each layer without looking | Thesis — can defend a segment/portfolio decision with data |
| **Secondary win** | Retention — passes delayed re-quiz | Calibration — confidence matches accuracy |
| **Capstone** | Draw value chain + name bottleneck per stage | 3-name portfolio + bull/bear defense |
| **Failure mode** | Can't explain back → layer not mastered | Overconfident wrong thesis → calibration penalty |
| **Celebration** | "Layer cleared" + skill tree node lit | "Thesis validated" + dossier stamped |

---

## Same Mechanic, Different Framing

Every retrieval gate has two prompt variants (see `retrievalGates.json` in [`03-retrieval-inversion-spec.md`](./03-retrieval-inversion-spec.md)).

### Example: Layer 04 Launch Infrastructure

| Element | Student | Investor |
|---------|---------|----------|
| **Gate prompt** | "Reusability cut $/kg by roughly what factor vs Shuttle?" | "Is launch the profit pool or the bottleneck-remover?" |
| **Options** | 2×, 10×, 100× | Profit pool / Bottleneck-remover |
| **Delta on reveal** | "Falcon 9 cut effective $/kg ~10×; Starship targets another order." | "Launch is ~$15B — small vs what it unlocks. Margin pools above." |
| **Follow-up (walk)** | "Explain why reusability matters in one sentence" | "Would you overweight or underweight launch cos in a space portfolio?" |

### Example: Layer 06 Data/Services

| Element | Student | Investor |
|---------|---------|----------|
| **Gate prompt** | "Planet sells primarily: raw images or change detection?" | "Do analytics margins depend on data exclusivity or compute cost?" |
| **Capstone tie-in** | Match 4 companies to what they sell | Identify which analytics names have exclusive data moats |

---

## Path-Specific Mechanics

### Student-only

| Mechanic | Description |
|----------|-------------|
| **Skill tree LayerRail** | 8 nodes; cleared = green check; locked = grey until prior cleared |
| **Explain-it-back** (run phase) | Free-text: "Explain layer N in your own words"; AI grades against narrative |
| **Spaced repetition** | Missed gates resurface on return visit (SM-2 interval) |
| **Streak counter** | "Day 3 of teardown" — light retention |

### Investor-only

| Mechanic | Description |
|----------|-------------|
| **Bottleneck hunt** | ValueChainMap nodes hide `bottleneck`; user identifies choke point |
| **Margin pool map** | Overlay on value chain showing where $ concentrates (ground $150B vs launch $15B) |
| **Portfolio builder** (run phase) | Pick 3–5 tickers; system stress-tests against layer bottlenecks |
| **Thesis sparring** (run phase) | AI plays skeptical GP: "Defend your overweight in components" |
| **Confidence calibration score** | Tracks over/under-confidence across gates |

### Shared (both paths)

| Mechanic | Notes |
|----------|-------|
| Predict-then-reveal gates | Different prompts, same structure |
| Component teardown | Student: "what does this do?"; Investor: "who supplies this?" |
| Company dossier collection | Student: collect all; Investor: collect + tag by segment exposure |
| 8-layer teardown completion | Both paths require clearing all 8 |

---

## State Model Extension

```typescript
export type Path = 'student' | 'investor'

export interface PathProgress {
  layerProgress: Record<number, LayerProgress>
  componentProgress: Record<SatPartId, ComponentProgress>
  retrievalAttempts: RetrievalAttempt[]
  capstoneComplete: boolean
  calibrationScore?: number      // investor only
  masteredLayers?: number[]      // student only (explain-back passed)
  portfolio?: string[]           // investor only (company IDs)
}

export interface OrbitalState {
  mode: Mode                     // cinematic | docked (existing)
  path: Path                     // NEW
  activeLayer: number
  bootDone: boolean
  hoveredPart: SatPartId | null
  selectedPart: SatPartId | null
  overlayCompanyId: string | null
  learningMode: 'explore' | 'learn'
  progress: Record<Path, PathProgress>  // path-specific progress
}
```

### Initialization

```typescript
const defaultPathProgress = (): PathProgress => ({
  layerProgress: { 1: 'active', 2: 'locked', 3: 'locked', /* ... */ 8: 'locked' },
  componentProgress: {},
  retrievalAttempts: [],
  capstoneComplete: false,
})

let state: OrbitalState = {
  // ...existing...
  path: 'student',
  learningMode: 'learn',
  progress: {
    student: defaultPathProgress(),
    investor: defaultPathProgress(),
  },
}
```

### Selector hook

```typescript
export function usePathProgress(): PathProgress {
  const { path, progress } = useOrbital()
  return progress[path]
}
```

Components read `path` to choose prompt variant; read `progress[path]` for cleared state.

---

## Wireflow: Full Session

```mermaid
flowchart TD
    Start[Boot sequence] --> PathPick{Select path}
    PathPick -->|student| StudentFlow
    PathPick -->|investor| InvestorFlow

    subgraph StudentFlow [Student Session]
        SL1[Layer 1 gate: recall prompt]
        SL1 --> SL1R[Reveal + delta]
        SL1R --> SL1C{Pass?}
        SL1C -->|yes| SL2[Layer 2 unlocked]
        SL1C -->|retry| SL1
        SL2 --> SL8[Layer 8 cleared]
        SL8 --> SCap[Capstone: draw value chain]
        SCap --> SExplain[Explain-it-back all layers]
    end

    subgraph InvestorFlow [Investor Session]
        IL1[Layer 1 gate: judgment prompt]
        IL1 --> IL1R[Reveal + margin context]
        IL1R --> IL1C{Pass + confidence}
        IL1C -->|yes| IL2[Layer 2 unlocked]
        IL2 --> IL8[Layer 8 cleared]
        IL8 --> IPort[Build 3-name portfolio]
        IPort --> ISpar[AI thesis sparring]
    end
```

---

## UI Copy Tone Guide

| Element | Student tone | Investor tone |
|---------|-------------|---------------|
| Gate header | "RECALL CHECK" | "THESIS CHECK" |
| Correct feedback | "Nailed it — here's why" | "Aligned — the data supports this" |
| Incorrect feedback | "Close — the key insight is..." | "Revisit — the bottleneck data suggests..." |
| Layer cleared | "LAYER MASTERED" | "LAYER VALIDATED" |
| Capstone | "EXPLAIN THE STACK" | "DEFEND YOUR PORTFOLIO" |

---

## Persistence

| Data | Storage | Scope |
|------|---------|-------|
| `path` preference | localStorage | global |
| `progress.student` | localStorage | per-path |
| `progress.investor` | localStorage | per-path |
| `retrievalAttempts` | localStorage → analytics (run) | per-path |
| Portfolio / capstone | localStorage | investor only |

No auth required for crawl/walk. Run-phase AI features may need session ID for rate limiting.

---

## Migration from Current State

Current [`orbitalStore.ts`](../../src/state/orbitalStore.ts) has no path or progress. Migration path:

1. Add `path`, `learningMode`, `progress` with defaults
2. Existing users default to `path: 'student'`, `learningMode: 'explore'` (no gates until opt-in)
3. Header toggle promotes to `learningMode: 'learn'`
4. No breaking changes to cinematic/docked mode behavior
