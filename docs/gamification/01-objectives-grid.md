# ORBITAL Objectives Grid

**Purpose:** For each of the 8 stack layers, define the ONE thing a **Student** must be able to recall/explain and the ONE thing an **Investor** must be able to judge. These objectives drive every gamification mechanic — if a mechanic doesn't serve an objective, cut it.

**Source data:** [`src/data/layers.json`](../../src/data/layers.json), [`src/data/valueChain.json`](../../src/data/valueChain.json)

---

## Summary Table

| # | Layer | Student must recall/explain | Investor must judge | Primary retrieval prompt |
|---|-------|----------------------------|---------------------|--------------------------|
| 01 | RAW MATERIALS | A satellite is a metallurgy problem first — name 3 critical materials and why supply concentration is a strategic risk | Whether upstream material bottlenecks (GaAs, rare earths, Ti) create durable moats or transient shocks | "Which material supply chain is most concentrated?" |
| 02 | COMPONENTS | The merchant component layer sits below primes; name 4 subsystem categories and why lead times — not launch — now gate constellation schedules | Whether component roll-ups (Rocket Lab, Redwire) are accretive platform plays or margin-compressed picks-and-shovels | "What gates constellation schedules today: launch or components?" |
| 03 | SPACECRAFT SYSTEMS | Integration turns parts into a bus; explain the shift from bespoke craft to product lines and the vertical-integration vs merchant-supply split | Whether bus manufacturing at scale (Starlink >6/day) is replicable or winner-take-most | "Vertical integration or merchant supply — which wins on cost?" |
| 04 | LAUNCH INFRASTRUCTURE | Reusability cut $/kg to LEO ~10× vs Shuttle; Falcon 9 ~$2.7k/kg, 20+ booster reuses | Whether launch is the profit pool (~$15B) or a bottleneck-remover that unlocks value above it | "Is launch the profit pool or the bottleneck-remover?" |
| 05 | GROUND INFRASTRUCTURE | Half the space economy never leaves the ground; explain ground-segment-as-a-service and why it's a durable revenue pool | Whether ground segment (~$150B) offers better risk-adjusted returns than launch or EO data | "Which layer has the largest market but least glamour?" |
| 06 | DATA / SERVICES | Value migrates from selling images to selling answers; name 3 data-service companies and what they actually sell | Whether analytics margins depend on upstream data exclusivity or are commoditizable | "Where do software margins meet space capex?" |
| 07 | END MARKETS | Every layer below exists because these markets pay; name the anchor customers (defense, broadband) and the fastest-growing wedges | Whether demand is government-anchored (defense ISR) or consumer-scalable (Starlink, D2C) — and where margin pools | "Which end market is anchor vs fastest-growing?" |
| 08 | COMPANIES | The corporate map spans vertically integrated giants, pure-play launchers, merchant consolidators, and defense primes; explain the roll-up pattern | Whether to back vertical integrators (cost advantage) or merchant breadth (optionality) — and which companies span how many layers | "Who is vertically integrated vs merchant-only?" |

---

## Layer-by-Layer Detail

### 01 — RAW MATERIALS

**Tagline:** *Everything in orbit began in a mine or a furnace*

**Student recall objective:**  
Explain that spacecraft structure and power depend on aerospace Al/Ti, CFRP, GaAs triple-junction cells (~30% efficiency), rare-earth magnets, and Li-ion — and that **supply concentration** (GaAs wafers, rare earths, aerospace titanium) is the sector's quietest strategic risk.

**Investor judgment objective:**  
Assess whether material bottlenecks create **investable moats** (e.g., epitaxy duopoly, germanium substrate duopoly) or are **geopolitical/transient** risks that don't translate to pricing power.

**Key figures to retrieve:** STRUCT MASS FRACTION 20–25%, GaAs CELL EFFICIENCY ~30%, Ti-6Al-4V >50% of aerospace Ti

**Value-chain nodes to link:** `vc-metals`, `vc-semis`, `vc-propellants`

**Suggested mechanic:** Material-match flashcards — match material → function → bottleneck

---

### 02 — COMPONENTS

**Tagline:** *The merchant supply chain behind every satellite*

**Student recall objective:**  
Name the merchant component categories (solar/power, GNC/attitude, RF/comms, electric propulsion) and explain that **component lead times (6–18 mo)** now set constellation schedules more than launch availability.

**Investor judgment objective:**  
Judge whether roll-up strategies (Rocket Lab: SolAero, Sinclair, ASI; Redwire acquisitions) build a **platform with pricing power** or a **low-margin parts catalog** in a consolidating market (~$17B/yr sat mfg).

**Key figures to retrieve:** SAT MFG MARKET $17B/yr, TYPICAL PART LEAD TIME 6–18 mo, SMALLSAT SHARE >90%

**Value-chain nodes:** `vc-power`, `vc-gnc`, `vc-rf`, `vc-thrusters`

**Suggested mechanic:** Component teardown challenge — "Click the subsystem that does X" in 3D scene

---

### 03 — SPACECRAFT SYSTEMS

**Tagline:** *Integration is the art; the bus is the platform*

**Student recall objective:**  
Explain systems integration (power, propulsion, ADCS, thermal, C&DH, payload) and the industry shift from **bespoke builds to product lines** (Arrow, LM400, 1300-class, Starlink line at >6/day peak).

**Investor judgment objective:**  
Evaluate the **vertical integration vs merchant supply** strategic split — who captures integration margin, and whether manufacturing throughput (not design) is the binding constraint.

**Key figures to retrieve:** STARLINK BUILD RATE >6 sat/day, ACTIVE SATELLITES ~11k, TYPICAL LEO DESIGN LIFE 5–7 yr

**Value-chain nodes:** `vc-bus`, `vc-payload`

**Suggested mechanic:** Bus-vs-payload cost split guess — "What % of vehicle cost is payload?" (30–60%)

---

### 04 — LAUNCH INFRASTRUCTURE

**Tagline:** *Reusability collapsed the cost of reaching orbit*

**Student recall objective:**  
Explain how Falcon 9 reusability cut effective **$/kg to LEO by ~10×** vs Shuttle era (~$2.7k/kg today), with boosters reusing 20+ times; Starship targets another order-of-magnitude drop.

**Investor judgment objective:**  
Judge launch as a **~$15B market that is small relative to what it unlocks** — a bottleneck-remover, not the primary profit pool. Assess pad turnaround, heavy-lift cadence (Starship), and range scheduling as real constraints.

**Key figures to retrieve:** F9 COST TO LEO ~$2.7k/kg, MAX BOOSTER REFLIGHTS 20+, ORBITAL LAUNCHES 2024 259

**Value-chain node:** `vc-launch`

**Suggested mechanic:** Predict-then-reveal — "Is the launch market larger or smaller than the ground segment?" (smaller: ~$15B vs ~$150B)

---

### 05 — GROUND INFRASTRUCTURE

**Tagline:** *Half the space economy never leaves the ground*

**Student recall objective:**  
Explain ground stations, mission control, tracking, and cloud-native downlink (AWS Ground Station, Azure Orbital); why **ground-segment-as-a-service** turned capex into opex; typical LEO contact windows (8–12 min).

**Investor judgment objective:**  
Assess whether the **~$150B ground segment** is the sector's most durable, least glamorous revenue pool — and whether cloud downlink (emerging, <$300M/yr) is infrastructure or feature.

**Key figures to retrieve:** GROUND SEGMENT MARKET ~$150B/yr, KSAT ANTENNAS 300+, TYPICAL LEO CONTACT WINDOW 8–12 min

**Value-chain nodes:** `vc-groundsta`, `vc-missionctl`, `vc-cloud`

**Suggested mechanic:** Bottleneck hunt — identify "trained operators don't scale to 10,000-satellite fleets"

---

### 06 — DATA / SERVICES

**Tagline:** *Photons to pixels to decisions*

**Student recall objective:**  
Trace the value chain from raw downlink → radiometric correction → orthorectification → analytics/APIs; explain the migration from **selling images to selling answers** (Planet change detection, Spire weather, LeoLabs SSA).

**Investor judgment objective:**  
Judge whether analytics (~$4B/yr EO analytics, where most new VC concentrates) has **durable margins tied to data exclusivity** or faces commoditization as compute costs fall.

**Key figures to retrieve:** EO DATA & SERVICES ~$8B/yr, PLANET DAILY COVERAGE ~350M km², TRACKED OBJECTS >10cm ~35k

**Value-chain nodes:** `vc-processing`, `vc-analytics`

**Suggested mechanic:** "What does this company sell?" — match Planet/Spire/LeoLabs to product (images vs answers vs warnings)

---

### 07 — END MARKETS

**Tagline:** *Where orbital capability becomes terrestrial demand*

**Student recall objective:**  
Name anchor demand drivers: **defense ISR** (anchor customer), **satellite broadband** (Starlink 4M+ subs), **GNSS** (~$1.5T enabled downstream value); identify fastest-growing wedges (climate, direct-to-cell).

**Investor judgment objective:**  
Assess demand durability: government-anchored (defense ~$30B US gov space spend) vs consumer-scalable (Starlink ~$8B/yr, D2C TAM $50B+); where **margin actually pools** vs where revenue is pass-through.

**Key figures to retrieve:** GLOBAL SPACE ECONOMY $570B, STARLINK SUBSCRIBERS 4M+, GNSS-ENABLED VALUE ~$1.5T

**Value-chain nodes:** `vc-broadband`, `vc-eo`, `vc-defense`, `vc-gnss`

**Suggested mechanic:** Market sizing ladder — rank end markets by size and growth rate

---

### 08 — COMPANIES

**Tagline:** *The operators of the full stack*

**Student recall objective:**  
Map the corporate landscape: vertically integrated giants (SpaceX: rocket + sat + terminal + service), pure-play launchers, merchant consolidators, EO specialists, defense primes, ground operators; explain the **roll-up consolidation pattern**.

**Investor judgment objective:**  
Build a thesis: **vertical integration wins on cost** vs **merchant supply wins on breadth**; identify which public names (RKLB, PL, ASTS, etc.) span multiple stack layers and whether that's diversification or complexity.

**Key figures to retrieve:** SPACEX VALUATION ~$350B, SECTOR VC 2024 ~$8B, PUBLIC SPACE COS 60+

**Suggested mechanic:** Company draft — collect dossiers; match company → segment(s) → layer(s)

---

## Cross-Layer Objectives (Meta)

These span all 8 layers and should appear in the finale / capstone challenge:

| Audience | Meta objective |
|----------|----------------|
| **Student** | Draw the value chain from raw material → end market in order, naming one bottleneck per stage |
| **Investor** | Defend a 3-name portfolio across the stack with explicit bottleneck and margin-pool reasoning |

---

## Mapping Objectives → Existing UI Surfaces

| Objective type | Primary surface | Secondary surface |
|----------------|-----------------|-------------------|
| Layer narrative recall | [`IntelPanel.tsx`](../../src/components/IntelPanel.tsx) | [`LayerRail.tsx`](../../src/components/LayerRail.tsx) |
| Subsystem identification | [`InspectorCard.tsx`](../../src/components/InspectorCard.tsx) | [`SatelliteScene3D.tsx`](../../src/three/SatelliteScene3D.tsx) |
| Bottleneck / market judgment | [`ValueChainMap.tsx`](../../src/components/ValueChainMap.tsx) | Intel Panel KEY FIGURES |
| Company / thesis mapping | [`CompanyOverlay.tsx`](../../src/components/CompanyOverlay.tsx) | Layer OPERATORS list |
