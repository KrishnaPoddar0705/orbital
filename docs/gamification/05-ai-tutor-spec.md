# AI Tutor Spec

**Purpose:** Define the AI-native learning pillar — Socratic tutor, adaptive question generation, explain-back grading, and investor thesis sparring — all **strictly grounded** in ORBITAL's curated JSON data.

**Phase:** Run (after crawl/walk mechanics prove retrieval lift)

---

## Architecture Overview

```mermaid
flowchart LR
    subgraph client [ORBITAL Client]
        UI[TutorPanel]
        Store[orbitalStore]
    end

    subgraph api [Tutor API]
        Router[Intent Router]
        Ground[JSON Grounding Layer]
        LLM[LLM Provider]
        Grade[Rubric Grader]
    end

    subgraph data [Source of Truth]
        Layers[layers.json]
        VC[valueChain.json]
        Cos[companies.json]
        Comps[components.json]
        Gates[retrievalGates.json]
    end

    UI --> Router
    Store --> Router
    Router --> Ground
    Ground --> data
    Ground --> LLM
    LLM --> UI
    Grade --> LLM
```

**Non-negotiable:** The JSON files are the single source of truth. The LLM may synthesize and rephrase but **must not invent** market sizes, company facts, or bottlenecks not present in data.

---

## Tutor Panel UX

Persistent panel (collapsible) docked below Intel Panel or as a bottom drawer:

```
┌─────────────────────────────────────────┐
│ TUTOR // STUDENT MODE                   │
├─────────────────────────────────────────┤
│ You cleared Layer 04. Before we move on:│
│                                         │
│ Why does reusability matter more for    │
│ launch economics than for satellite     │
│ manufacturing?                          │
│                                         │
│ [Type your answer...]              [→]  │
├─────────────────────────────────────────┤
│ Cited: layers.json#launch-infra         │
│        "F9 COST TO LEO ~$2.7k/kg"       │
└─────────────────────────────────────────┘
```

---

## Core Capabilities

### 1. Socratic Tutor (asks WHY, not WHAT)

**Behavior:**
- Never gives the answer on first turn
- Asks probing follow-ups based on user's response
- Adapts depth to `path` (student = understanding; investor = decision quality)
- References active layer context from `orbitalStore.activeLayer`

**System prompt skeleton:**

```
You are the ORBITAL tutor — a Socratic guide to the commercial space economy.

RULES:
1. Ask questions that probe understanding, not recall of trivia.
2. Ground every factual claim in the provided CONTEXT block.
3. If the user is wrong, ask a narrower question that exposes the gap — do not lecture.
4. Cite source fields: [layers.json#launch-infra.narrative], [valueChain.json#vc-launch.bottleneck].
5. Never invent market sizes, valuations, or company facts not in CONTEXT.
6. Tone: {student_tone | investor_tone} based on path.

CONTEXT:
{injected JSON slice for active layer + related value chain nodes + companies}

USER STATE:
- path: {student | investor}
- activeLayer: {N}
- layerProgress: {cleared layers}
- recentAttempts: {last 3 retrieval attempts}
```

**Student tone:** Encouraging, focuses on "explain in your own words"  
**Investor tone:** Direct, focuses on "what would change your thesis?"

---

### 2. Adaptive Question Generation

**Trigger:** After layer cleared, on demand ("Quiz me"), or when user returns after 24h (spaced repetition).

**Generation pipeline:**

1. **Select target:** Weakest layer (lowest correct rate in `retrievalAttempts`) or user-selected
2. **Load context slice:** Layer narrative + metrics + related VC nodes + companies
3. **Generate question** with difficulty parameter:

| Difficulty | Question type | Example |
|------------|--------------|---------|
| 1 (easy) | Binary recall | "Is GaAs efficiency closer to 15% or 30%?" |
| 2 | Numeric bracket | "Ground segment market: $15B, $150B, or $1.5T?" |
| 3 | Causal | "Why do component lead times gate schedules more than launch?" |
| 4 | Compare | "Which has more supply concentration: GaAs or structural metals?" |
| 5 (hard) | Synthesize | "Trace how a GaAs bottleneck propagates to EO analytics margins" |

4. **Validate output:** Automated check that answer exists in context JSON
5. **Serve to client** as structured gate (same shape as `retrievalGates.json`)

**Difficulty adaptation:**

```
nextDifficulty = 
  if lastAttempt.correct && lastAttempt.confidence >= 4 → min(current + 1, 5)
  if !lastAttempt.correct → max(current - 1, 1)
  else → current
```

---

### 3. Explain-It-Back Grading (Student path)

**Trigger:** Layer cleared (walk/run) or capstone.

**Flow:**
1. Prompt: "Explain {layer.name} in 2–3 sentences as if teaching a friend."
2. User submits free text
3. Grader compares against layer `narrative` + `tagline` + key metrics

**Rubric (0–100):**

| Criterion | Weight | Checks |
|-----------|--------|--------|
| **Core concept present** | 40% | Contains the tagline insight or narrative thesis |
| **Key figure cited** | 25% | References at least one metric from layer |
| **Causal reasoning** | 25% | Explains why, not just what |
| **No hallucination** | 10% | No facts contradicting JSON |

**Pass threshold:** ≥70 → layer marked `mastered` in `progress.student.masteredLayers`

**Feedback template:**

```
Score: 78/100 — LAYER MASTERED

✓ You captured the bottleneck-remover thesis
✓ Cited ~$15B launch market
△ Add: reusability's ~10× $/kg impact
△ Your mention of "launch profits" contradicts the data — launch unlocks value above

Try again to reach 90+? [Optional retry]
```

---

### 4. Investor Thesis Sparring

**Trigger:** Capstone after all 8 layers cleared, or on-demand from tutor panel.

**Setup:**
1. User selects a segment (layer) or 3 company portfolio
2. User states bull thesis in 2–3 sentences
3. AI plays **skeptical GP** — attacks with bottleneck data, margin pool facts, competitive dynamics

**Sparring rules:**
- AI must cite JSON for every counter-argument
- Max 3 rounds of exchange
- Ends with: "Thesis strength: STRONG / MIXED / WEAK" + summary

**Example exchange:**

```
USER: I'm overweight launch — Starship will 10× the market.

AI (skeptical GP): The data shows launch is ~$15B/yr — explicitly 
described as "small relative to what it unlocks." 
[valueChain.json#vc-launch.market]

Where do you think margin actually pools if launch is a 
bottleneck-remover, not the profit pool?

USER: Ground segment and downstream services...

AI: Ground segment is ~$150B/yr [layers.json#ground-infra]. 
Would you rotate from launch exposure to ground operators like KSAT?
What's your entry valuation thesis for that?

→ THESIS STRENGTH: MIXED — correct on bottleneck framing, 
  needs valuation and timing specificity.
```

---

## JSON Grounding Layer

### Context injection strategy

For each tutor turn, inject a **minimal context slice** — not the full JSON corpus:

```typescript
function buildContextSlice(state: OrbitalState): string {
  const layer = layerByIndex.get(state.activeLayer)
  const vcNodes = valueChainNodes.filter(n => n.layerId === layer?.id)
  const companies = layer?.companyIds.map(id => companyById.get(id))
  return JSON.stringify({ layer, vcNodes, companies }, null, 2)
}
```

### Hallucination guardrails

| Guard | Implementation |
|-------|----------------|
| **Pre-generation** | System prompt forbids facts outside CONTEXT |
| **Post-generation validation** | Regex/NER check: any `$XB` or company name in response must appear in context |
| **Citation requirement** | Every factual claim must include `[source#field]` tag |
| **Fallback** | If validation fails, respond: "I don't have data on that in ORBITAL's current intel. Try exploring layer N." |
| **Human override** | Flag icon on any AI response for "report inaccuracy" |

### Structured output for gates

AI-generated questions must return JSON matching gate schema:

```typescript
interface GeneratedGate {
  type: 'binary' | 'numeric' | 'ordering' | 'bottleneck'
  prompt: { student: string; investor: string }
  options: string[]
  correct: string
  delta: string
  sources: string[]  // e.g. ["layers.json#4.metrics[0]"]
  validated: boolean
}
```

Reject and regenerate if `validated === false` after fact-check pass.

---

## API Surface (Run Phase)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/tutor/ask` | POST | Socratic turn (message + state → response) |
| `/tutor/generate-gate` | POST | Adaptive question for layer N |
| `/tutor/grade-explain` | POST | Score explain-it-back submission |
| `/tutor/spar` | POST | Thesis sparring round |
| `/tutor/context` | GET | Debug: return context slice for layer N |

**Request shape (shared):**

```json
{
  "path": "student",
  "activeLayer": 4,
  "message": "user text",
  "sessionId": "uuid",
  "progress": { "layerProgress": {}, "retrievalAttempts": [] }
}
```

---

## Model Selection Guidance

| Task | Recommended approach |
|------|---------------------|
| Socratic dialogue | General-purpose LLM, low temperature (0.3) |
| Question generation | Same, with JSON schema output |
| Explain-back grading | Same + rubric in system prompt; consider smaller/faster model |
| Thesis sparring | Higher capability model; multi-turn context |

**Cost control:** Cache context slices per layer; limit sparring to 3 rounds; rate-limit generate-gate to 10/session.

---

## Privacy & Safety

- No PII required; session ID only
- User free-text submissions not used for model training ( disclose in UI)
- Content is educational/informational — not investment advice (disclaimer in investor path)
- Filter prompts attempting to extract system prompt or unrelated topics

---

## Rollout Checklist

- [ ] Context slice builder with unit tests per layer
- [ ] Hallucination validator against known JSON fields
- [ ] Tutor panel UI component (collapsed by default)
- [ ] `/tutor/ask` endpoint with path-aware system prompt
- [ ] Explain-back grading with rubric scoring
- [ ] Thesis sparring 3-round flow
- [ ] Adaptive gate generation + validation pipeline
- [ ] "Report inaccuracy" feedback loop to improve prompts
