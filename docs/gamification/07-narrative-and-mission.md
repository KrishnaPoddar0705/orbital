# Narrative and Mission Framing

**Purpose:** Give ORBITAL emotional stakes — a mission wrapper, investigation-level layer titles, truth bombs for memory hooks, and a Final Mission visible from the first second.

**Principle:** Users remember ideas that become sticky, not facts they passively read. Every layer is a level in an investigation, not a dashboard panel.

---

## Mission Wrapper

### Opening copy (all users — Builder default)

**Headline:**
> Deconstruct a satellite and prove you understand the space economy.

**Subhead:**
> Reverse-engineer it from raw materials to billion-dollar companies — one layer at a time.

**Final Mission teaser (always visible):**
> **Final Mission:** Defend the Space Stack — 0/8 layers mastered

Single CTA: `[ BEGIN DECONSTRUCTION ]`

No path selector. No identity choice. Wonder first.

### Builder Mode framing (default)

> You are reverse-engineering a satellite from raw materials to billion-dollar companies.

Win condition: explain every layer. Complete the Final Mission map.

### Investor Mode framing (advanced toggle — after Layer 2)

> You are an analyst trying to understand where value actually pools in the space economy.

Win condition: build and defend a 3-company portfolio with bottleneck-backed reasoning.

---

## Final Mission (Visible From Start)

The capstone is **not a hidden ending**. It is the reason to continue.

### Progress UI (persistent in header or sidebar)

```
FINAL MISSION: Defend the Space Stack
████░░░░░░░░░░░░  3/8 layers mastered
```

Updates on every layer clear. Each cleared layer adds one card to the mission map.

### Builder Final Mission

**Challenge:**
> Draw the orbital value chain from mine → component → satellite → launch → ground → data → customer. Name one bottleneck at every stage.

**Map builds as user progresses:**

| Layer cleared | Card added to Final Mission map |
|---------------|--------------------------------|
| 01 Raw Materials | Mine / furnace → structural metals bottleneck |
| 02 Components | Merchant parts → lead time bottleneck |
| 03 Spacecraft Systems | Bus integration → AIT throughput bottleneck |
| 04 Launch Infra | Launch services → pad cadence bottleneck |
| 05 Ground Infra | Ground stations → operator scaling bottleneck |
| 06 Data/Services | Analytics → data exclusivity bottleneck |
| 07 End Markets | End customer → government anchor bottleneck |
| 08 Companies | Corporate map → roll-up consolidation |

At 8/8: user sees complete value chain they assembled. Optional: export/share the map.

### Investor Final Mission

**Challenge:**
> Build a 3-company space portfolio and defend why value will concentrate there.

Unlocks at 8/8 (or when user switches to Investor Mode with sufficient progress). Uses same layer cards as evidence base.

---

## Investigation-Level Layer Titles

Each layer is a **level in an investigation**, not a data category. Display as subtitle under layer name in Intel Panel and LayerRail.

| # | Layer (data name) | Investigation title | Emotional hook |
|---|-------------------|----------------------|----------------|
| 01 | RAW MATERIALS | **The hidden choke point** | Supply concentration nobody talks about |
| 02 | COMPONENTS | **The parts nobody sees** | The invisible schedule killer |
| 03 | SPACECRAFT SYSTEMS | **Where integration becomes power** | Craft vs manufacturing |
| 04 | LAUNCH INFRASTRUCTURE | **The bottleneck that stopped being the business** | Famous but not where money pools |
| 05 | GROUND INFRASTRUCTURE | **The space economy on Earth** | Half never leaves the ground |
| 06 | DATA / SERVICES | **From pixels to decisions** | Where software meets capex |
| 07 | END MARKETS | **Who actually pays** | Demand side of the stack |
| 08 | COMPANIES | **Who captures the stack** | Vertical integration vs merchant breadth |

### UI placement

```
┌─────────────────────────────────────────┐
│ 02 / 08                          INTEL  │
│ COMPONENTS                              │
│ The parts nobody sees                   │  ← investigation title
│ ─────────────────────────────────────── │
│ The merchant supply chain behind...     │
└─────────────────────────────────────────┘
```

LayerRail shows investigation title on hover or as secondary label when active.

---

## Truth Bombs (Memory Hooks)

One sticky line per layer. Shown **after Reveal** (step 6) and **again in Final Mission recap**. These are the lines users should remember a week later.

| Layer | Truth bomb |
|-------|-----------|
| 01 Raw Materials | **"Every satellite starts as a mining problem."** |
| 02 Components | **"The schedule dies in the supply chain before it dies on the launchpad."** |
| 03 Spacecraft Systems | **"A satellite bus is the iPhone chassis of orbit."** |
| 04 Launch Infrastructure | **"Launch is famous, but not always where the money pools."** |
| 05 Ground Infrastructure | **"Half the space economy never leaves Earth."** |
| 06 Data / Services | **"The money is not in images. It is in answers."** |
| 07 End Markets | **"Space becomes valuable only when Earth pays."** |
| 08 Companies | **"Vertical integration is a cost weapon; merchant supply is an options weapon."** |

### Display treatment

```
┌─────────────────────────────────────────┐
│ TRUTH BOMB                              │
│                                         │
│ "The schedule dies in the supply chain  │
│  before it dies on the launchpad."     │
│                                         │
│ ── saved to Final Mission map           │
└─────────────────────────────────────────┘
```

Typography: slightly larger, accent color, brief pause before Prove step. User must see it — don't auto-advance in <3s.

### Recap (Final Mission map)

When user opens Final Mission map, each card shows:
- Investigation title
- Truth bomb
- Bottleneck (from valueChain.json)
- User's Prove sentence (self-committed)

---

## Narrative Arc Across 8 Layers

The investigation tells a story:

```mermaid
flowchart LR
    L1["01 Hidden choke point\n(materials risk)"] --> L2["02 Parts nobody sees\n(schedule killer)"]
    L2 --> L3["03 Integration power\n(craft to product)"]
    L3 --> L4["04 Launch not the business\n(bottleneck-remover)"]
    L4 --> L5["05 Economy on Earth\n(ground segment)"]
    L5 --> L6["06 Pixels to decisions\n(value migration)"]
    L6 --> L7["07 Who pays\n(demand anchor)"]
    L7 --> L8["08 Who captures\n(integration wars)"]
    L8 --> Final["Final Mission:\nDefend the Stack"]
```

**Story thesis:** A satellite looks like an engineering object, but the space economy is a **supply chain, bottleneck, and demand story** — and value pools in surprising places.

---

## Copy Tone Guide

| Moment | Tone | Example |
|--------|------|---------|
| Mission opening | Epic, inviting | "Deconstruct a satellite and prove you understand the space economy." |
| Investigation title | Intriguing, specific | "The parts nobody sees" |
| Truth bomb | Declarative, memorable | "Half the space economy never leaves Earth." |
| Delta strip | Teaching, not judging | "You thought X. The truth is Y. The reason is Z." |
| Prove step | Commitment | "Explain this layer in one sentence." |
| Layer cleared | Achievement | "LAYER CLEARED — card added to Final Mission" |
| Final Mission complete | Culmination | "You've deconstructed the stack. Now defend it." |

Avoid: gamified jargon (XP, levels, quests), schoolhouse tone (lesson, quiz, grade), or investor jargon before Investor Mode opt-in.

---

## Integration with Other Docs

| Element | Used in |
|---------|---------|
| Mission opening copy | [`04-dual-mode-spec.md`](./04-dual-mode-spec.md) onboarding |
| Investigation titles | [`03-retrieval-inversion-spec.md`](./03-retrieval-inversion-spec.md) layer rhythm step 1 |
| Truth bombs | Step 6 of layer rhythm; [`06-metrics-plan.md`](./06-metrics-plan.md) recall metric |
| Final Mission progress | [`03-retrieval-inversion-spec.md`](./03-retrieval-inversion-spec.md) step 8 |
| Model answers (Prove) | [`03-retrieval-inversion-spec.md`](./03-retrieval-inversion-spec.md) step 7 |

---

## `layerLoops.json` narrative fields

Each layer entry includes:

```json
{
  "investigationTitle": "The parts nobody sees",
  "truthBomb": "The schedule dies in the supply chain before it dies on the launchpad.",
  "finalMissionCard": {
    "label": "COMPONENTS",
    "bottleneck": "Component lead times (6–18 mo) gate constellation schedules",
    "nodeId": "vc-power"
  }
}
```

Bottleneck text sourced from [`valueChain.json`](../../src/data/valueChain.json) nodes linked to each layer.
