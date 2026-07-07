# Mechanic Scoring Matrix

**Purpose:** Score each gamification mechanic on **learning impact** (1–10) and **build effort** (1–10, where 10 = hardest). Pick **crawl-phase winners** — high impact, low effort.

**Scoring rubric:**

- **Learning impact:** Does it force retrieval (recall/decide) before reveal? Does research show it improves retention?
- **Build effort:** New content required? New backend? Touches how many components?

---

## Full Mechanic Bank

| Mechanic | Learning impact | Build effort | Impact/Effort ratio | Phase | Notes |
|----------|:---------------:|:------------:|:-------------------:|:-----:|-------|
| **Predict-then-reveal (IntelPanel gate)** | 9 | 3 | **3.0** | **Crawl** | Gates narrative/metrics behind a guess; uses existing `layers.json` data |
| **Per-layer "cleared" state (LayerRail)** | 7 | 2 | **3.5** | **Crawl** | Extends `orbitalStore.ts`; visual skill-tree affordance on rail |
| **Bottleneck hunt (ValueChainMap)** | 9 | 4 | **2.25** | **Crawl** | `bottleneck` field already in every node; hide + quiz |
| **Component teardown challenge (3D)** | 8 | 5 | 1.6 | Walk | Uses 12 parts in `components.json`; raycast already exists |
| **Supply-chain builder puzzle** | 9 | 7 | 1.3 | Walk | 19 nodes / 24 edges; drag-connect or trace-path mode |
| **Company draft / dossier collection** | 7 | 5 | 1.4 | Walk | ~30 companies; overlay already built |
| **Market sizing ladder (rank layers)** | 8 | 3 | **2.67** | **Crawl** | Compare KEY FIGURES across layers; no new data |
| **Streaks / daily layer goal** | 5 | 3 | 1.67 | Walk | Retention scaffolding; needs localStorage |
| **Explain-it-back (AI graded)** | 10 | 8 | 1.25 | Run | Highest retention mechanic; needs AI backend |
| **AI Socratic tutor panel** | 9 | 8 | 1.13 | Run | Persistent companion; JSON-grounded |
| **Investor thesis sparring (AI)** | 9 | 8 | 1.13 | Run | Bull/bear against user's segment pick |
| **Adaptive infinite questions (AI)** | 8 | 7 | 1.14 | Run | Generated from JSON; difficulty tuning |
| **Spaced repetition queue** | 9 | 6 | 1.5 | Walk | Resurface missed concepts on return visits |
| **Pre/post layer quiz (formal)** | 8 | 4 | 2.0 | Walk | 3 questions per layer; measurable delta |
| **Portfolio builder (investor)** | 8 | 7 | 1.14 | Run | Pick 3–5 names; stress-test against bottlenecks |
| **Confidence calibration** | 7 | 3 | **2.33** | **Crawl** | Ask confidence 1–5 before reveal; track over/under-confidence |

---

## Impact vs Effort Quadrant

```
Learning Impact
     10 │                    ● Explain-it-back
        │              ● AI Socratic tutor
        │              ● Thesis sparring
      8 │    ● Predict-then-reveal    ● Bottleneck hunt
        │    ● Supply-chain puzzle    ● Component teardown
        │    ● Market sizing ladder
      6 │         ● Company draft
        │              ● Streaks
      4 │
        └──────────────────────────────────────── Build Effort
          2        4        6        8       10

  TOP-LEFT = CRAWL WINNERS (high impact, low effort)
```

---

## Crawl-Phase Winners (Implement First)

These four mechanics prove learning lift with minimal new content:

### 1. Predict-then-reveal (IntelPanel gate) — **Priority #1**

- **Impact:** 9 | **Effort:** 3
- Gate each layer's Intel Panel behind 1–2 quick predictions (market size comparison, bottleneck guess, operator match)
- Uses 100% existing JSON; no AI required
- See [`03-retrieval-inversion-spec.md`](./03-retrieval-inversion-spec.md)

### 2. Per-layer cleared state (LayerRail skill tree) — **Priority #2**

- **Impact:** 7 | **Effort:** 2
- Add `layerProgress: Record<number, 'locked' | 'active' | 'cleared'>` to store
- Rail shows checkmark / lock icon per layer; cleared = passed retrieval gate
- Unlocks next layer only after clearing current (optional strict mode)

### 3. Market sizing ladder — **Priority #3**

- **Impact:** 8 | **Effort:** 3
- Before revealing KEY FIGURES, ask: "Rank these 3 metrics largest → smallest" or "Bigger or smaller than layer below?"
- Forces comparative reasoning — the insight investors actually use

### 4. Confidence calibration — **Priority #4**

- **Impact:** 7 | **Effort:** 3
- After each prediction, ask "How confident? 1–5"
- Track calibration score over session; investors especially benefit from knowing when they're guessing vs knowing

---

## Walk-Phase (Second Wave)

| Mechanic | Why wait |
|----------|----------|
| Bottleneck hunt | Needs ValueChainMap interaction mode toggle |
| Component teardown challenge | Needs 3D prompt UI overlay |
| Company draft / dossier collection | Needs progress persistence + card UI |
| Spaced repetition queue | Needs missed-concept tracking from crawl gates |
| Pre/post layer quiz | Needs question bank (can start with 3 static Qs per layer) |
| Streaks / daily layer | Needs localStorage + return-visit logic |

---

## Run-Phase (AI-Native)

| Mechanic | Why wait |
|----------|----------|
| AI Socratic tutor | Needs LLM backend + JSON grounding pipeline |
| Explain-it-back grading | Needs rubric + LLM scoring |
| Adaptive infinite questions | Needs performance tracking + generation |
| Investor thesis sparring | Needs multi-turn conversation + data citations |
| Portfolio builder | Needs portfolio state + stress-test logic |

---

## Mechanic → Objective Mapping

| Layer | Crawl mechanic | Walk mechanic | Run mechanic |
|-------|---------------|---------------|--------------|
| 01 Raw Materials | Material supply guess | Material-match flashcards | AI: "Explain GaAs bottleneck" |
| 02 Components | Lead time vs launch guess | Component teardown click | AI: adaptive subsystem Qs |
| 03 Spacecraft Systems | Bus build rate guess | Bus vs payload cost split | AI: vertical vs merchant debate |
| 04 Launch Infra | Launch vs ground market size | Bottleneck hunt on `vc-launch` | AI: thesis sparring on launch cos |
| 05 Ground Infra | Contact window recall | Bottleneck hunt on `vc-missionctl` | AI: ground segment thesis |
| 06 Data/Services | Image vs answer product match | Company product match | AI: analytics margin debate |
| 07 End Markets | Anchor vs growth market rank | Market sizing ladder | AI: portfolio stress-test |
| 08 Companies | Integration pattern guess | Company draft collection | AI: bull/bear on pick |

---

## Anti-Patterns to Avoid

| Mechanic | Why skip or deprioritize |
|----------|-------------------------|
| Points / XP alone | No retrieval = no retention lift |
| Badges for scrolling | Rewards passive consumption |
| Leaderboards (early) | Wrong incentive for learning; add later for engagement |
| Trivia unrelated to objectives | Feels gamey without teaching |
| Unlocking cosmetics only | Doesn't serve student or investor win conditions |
