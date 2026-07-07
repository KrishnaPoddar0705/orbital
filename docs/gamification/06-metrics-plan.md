# Learning Measurement Plan

**Purpose:** Define how we know gamification **actually maximizes learning** — metrics before mechanics, measurement built into crawl phase from day one.

**Principle:** If we can't measure it, we can't claim the experience educates. Every mechanic in [`02-mechanic-scoring.md`](./02-mechanic-scoring.md) maps to at least one metric below.

---

## Measurement Framework

```mermaid
flowchart TB
    subgraph input [User Actions]
        Gates[Retrieval gate attempts]
        Explores[Free exploration events]
        Returns[Return visits]
        Capstone[Capstone completion]
    end

    subgraph metrics [Metrics Layer]
        PrePost[Pre/post delta]
        Retention[Delayed retention]
        Mastery[Layer mastery rate]
        Thesis[Thesis quality score]
        Calib[Confidence calibration]
        Flow[Time-in-flow]
    end

    subgraph output [Outcomes]
        LearnProof[Learning validated]
        Iterate[Mechanic iteration]
    end

    input --> metrics --> output
```

---

## Primary Metrics by Audience

### Student Path

| Metric | Definition | Target (crawl) | Target (run) | Collection |
|--------|-----------|----------------|--------------|------------|
| **Pre/post delta** | Score on 3 layer questions before vs after session | +20% avg | +35% avg | Gate attempts first vs retry |
| **Delayed retention** | Correct rate on same layer questions after 7 days | — | ≥60% of immediate | Spaced repetition queue |
| **Layers mastered** | Layers with explain-back score ≥70 | — | ≥6/8 per session | AI grader |
| **Gate first-attempt accuracy** | % correct on primary gate, first try | 40–60% | 50–65% | `retrievalAttempts` |
| **Delta strip dwell time** | Avg seconds on correction UI | ≥3s | ≥5s | Analytics event |
| **Explain-back score** | Rubric score 0–100 per layer | — | avg ≥75 | AI grader |
| **Capstone completion** | Drew value chain + named bottlenecks | — | ≥50% of starters | Client event |

### Investor Path

| Metric | Definition | Target (crawl) | Target (run) | Collection |
|--------|-----------|----------------|--------------|------------|
| **Bottleneck ID rate** | Correct bottleneck on first attempt per VC node | ≥50% | ≥65% | Gate + VC map |
| **Thesis quality score** | AI rubric on capstone thesis (0–100) | — | avg ≥70 | Thesis sparring |
| **Confidence calibration** | \|confidence - accuracy\| averaged across gates | ≤1.0 scale pts | ≤0.7 | confidence field |
| **Portfolio coherence** | Selected names span ≥3 layers without contradiction | — | ≥80% | Portfolio builder |
| **Margin pool accuracy** | Correctly identifies largest market layer | ≥70% | ≥85% | Market sizing gates |
| **Sparring rounds completed** | Finished 3-round thesis spar | — | ≥60% of capstone starters | Tutor API |

### Shared (Both Paths)

| Metric | Definition | Target | Collection |
|--------|-----------|--------|------------|
| **Teardown completion** | Cleared all 8 layers in one session | ≥70% | `layerProgress` |
| **Session return rate** | Returned within 7 days | ≥30% | localStorage + analytics |
| **Time-in-flow** | Active engagement time (not idle) | ≥8 min/session | Activity heartbeat |
| **Explore → Learn conversion** | Switched from explore to learn mode | ≥40% | Mode toggle event |
| **Path completion** | Finished capstone for selected path | ≥50% | `capstoneComplete` |

---

## Pre/Post Assessment Design

### Crawl phase (embedded, zero friction)

No separate "quiz" — the retrieval gates **are** the assessment.

| When | What | How |
|------|------|-----|
| **Pre (implicit)** | First gate attempt on layer N | Record `retrievalAttempts[].correct` on first try |
| **Post (implicit)** | Retry or return visit on layer N | Compare second attempt vs first |
| **Delta** | `(postScore - preScore) / preScore` | Per layer, per session, per user |

**Layer question bank (3 static questions each, crawl):**

Stored in `retrievalGates.json` — primary gate + 2 alternates for retest.

Example Layer 04:
1. "Launch market: profit pool or bottleneck-remover?" (primary)
2. "F9 $/kg closer to $500, $2,700, or $27,000?" (alternate)
3. "Rank: launch market, ground segment, global space economy" (alternate)

### Walk phase (light formal)

Optional 8-question recap at capstone entry — same questions as gates but administered as a block. Provides clean pre/post for users who complete full teardown.

### Run phase (AI-adaptive)

AI generates novel questions from JSON; tracks difficulty progression. Pre/post becomes **ability estimate** (Elo-style or simple running accuracy by difficulty tier).

---

## Retention Measurement (Spaced Repetition)

```mermaid
flowchart LR
    Day0[Session 1: learn layer 4] --> Day1[Day 1: no prompt]
    Day1 --> Day3[Day 3: resurface gate]
    Day3 --> Day7[Day 7: resurface again]
    Day7 --> Score[Retention score]
```

| Interval | Action | Metric |
|----------|--------|--------|
| 0 | First gate attempt | Immediate accuracy |
| +1 day | — | (no test — avoid fatigue) |
| +3 days | Resurface missed or low-confidence gate | 3-day retention rate |
| +7 days | Resurface same layer alternate question | 7-day retention rate |
| +30 days | Capstone prep quiz | 30-day retention rate |

**Retention rate** = `correct at interval N / total resurface attempts at interval N`

Target: 7-day retention ≥60% of immediate accuracy.

---

## Confidence Calibration Formula

For each gate attempt with confidence `C` (1–5) and outcome `A` (0 or 1):

```
calibrationError = |C/5 - A|
```

**Session calibration score** = `1 - mean(calibrationError)` → 0 to 1 scale

| Score | Interpretation |
|-------|----------------|
| ≥0.85 | Well calibrated |
| 0.70–0.84 | Slightly over/under confident |
| <0.70 | miscalibrated — show coaching tip |

Investor path surfaces this in header: `CALIBRATION: 0.82`

---

## Thesis Quality Rubric (Investor Capstone)

AI scores 0–100 on:

| Criterion | Weight | Description |
|-----------|--------|-------------|
| **Bottleneck grounding** | 30% | Thesis cites real bottlenecks from valueChain.json |
| **Margin pool logic** | 25% | Correctly identifies where value concentrates |
| **Risk acknowledgment** | 20% | Names what would break the thesis |
| **Data citation** | 15% | References specific metrics/companies from JSON |
| **Coherence** | 10% | Portfolio selections don't contradict thesis |

Pass: ≥70. Strong: ≥85.

---

## Analytics Event Schema

Minimal event taxonomy for crawl phase (localStorage + optional PostHog/similar):

```typescript
type LearningEvent =
  | { type: 'gate_attempt'; layerIndex: number; path: Path; gateType: string; correct: boolean; confidence: 1|2|3|4|5; attemptNumber: number }
  | { type: 'gate_reveal'; layerIndex: number; dwellMs: number }
  | { type: 'layer_cleared'; layerIndex: number; path: Path }
  | { type: 'component_gate'; partId: SatPartId; correct: boolean }
  | { type: 'mode_switch'; from: string; to: string }
  | { type: 'path_switch'; from: Path; to: Path }
  | { type: 'session_start'; path: Path; learningMode: string }
  | { type: 'session_end'; durationMs: number; layersCleared: number }
  | { type: 'capstone_start'; path: Path }
  | { type: 'capstone_complete'; path: Path; score?: number }
  | { type: 'explain_back'; layerIndex: number; score: number }
  | { type: 'thesis_spar'; round: number; thesisStrength: string }
```

Persist to `localStorage` key `orbital-learning-events` (last 500 events). Export for analysis in walk phase.

---

## Dashboard (Run Phase)

Internal dashboard — not user-facing initially:

| View | Shows |
|------|-------|
| **Learning lift** | Pre/post delta by layer, by path |
| **Retention curve** | 3d / 7d / 30d retention by layer |
| **Gate difficulty** | First-attempt accuracy per gate — flag too easy/hard |
| **Drop-off funnel** | Boot → path select → L1 → L4 → L8 → capstone |
| **Calibration dist** | Histogram of investor calibration scores |
| **AI tutor quality** | Hallucination flags, inaccuracy reports |

---

## Experiment Design (A/B for Crawl)

When rolling out retrieval gates:

| Arm | Experience |
|-----|------------|
| **Control (A)** | Current passive reveal — `learningMode: 'explore'` |
| **Treatment (B)** | Predict-then-reveal gates — `learningMode: 'learn'` |

**Primary endpoint:** 7-day retention on Layer 04 alternate question (administered via email/link or return visit prompt)

**Secondary endpoints:** Teardown completion rate, session duration, return rate

**Sample:** Randomize at first visit; minimum 100 users per arm before reading results.

---

## Success Criteria Summary

### Crawl phase proves learning lift when:

- [ ] Gate first-attempt accuracy is 40–60% (not too easy)
- [ ] Retry accuracy is ≥15% higher than first attempt (learning happening)
- [ ] Delta strip dwell ≥3s (corrections read)
- [ ] Teardown completion ≥70%
- [ ] Treatment arm shows ≥10% higher 7-day retention vs control

### Run phase proves AI-era education when:

- [ ] Explain-back avg ≥75 (student)
- [ ] Thesis quality avg ≥70 (investor)
- [ ] Calibration score avg ≥0.80 (investor)
- [ ] Hallucination report rate <2% of AI turns
- [ ] 30-day retention ≥50% of immediate accuracy

---

## Metric → Mechanic Traceability

| Mechanic | Primary metric |
|----------|---------------|
| Predict-then-reveal | Pre/post delta, first-attempt accuracy |
| Layer cleared state | Teardown completion |
| Confidence calibration | Calibration score |
| Market sizing ladder | Margin pool accuracy |
| Bottleneck hunt | Bottleneck ID rate |
| Explain-it-back | Explain-back score, layers mastered |
| Thesis sparring | Thesis quality score |
| Spaced repetition | Delayed retention |
| AI adaptive questions | Difficulty progression, retention |
| Streaks | Session return rate |

Every mechanic in the plan has a metric. If implementation can't measure it, revise the mechanic or add instrumentation first.
