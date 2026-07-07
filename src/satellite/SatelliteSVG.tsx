import { memo } from 'react'
import { SAT_VIEWBOX } from './partIds'

/* Cabinet-projection helpers: depth recedes up-right at (0.5d, -0.25d) */

const isoSilhouette = (cx: number, y: number, w: number, h: number, d: number) => {
  const x0 = cx - w / 2
  const x1 = cx + w / 2
  const dx = d * 0.5
  const dy = d * 0.25
  return `M${x0},${y + h} L${x0},${y} L${x0 + dx},${y - dy} L${x1 + dx},${y - dy} L${x1 + dx},${y + h - dy} L${x1},${y + h} Z`
}

interface IsoBoxProps {
  cx: number
  y: number
  w: number
  h: number
  d: number
  frontOpacity?: number
  children?: React.ReactNode
}

/** Axonometric box: front + top + right faces, plus edge overlay and glow silhouette */
function IsoBox({ cx, y, w, h, d, frontOpacity = 0.6, children }: IsoBoxProps) {
  const x0 = cx - w / 2
  const x1 = cx + w / 2
  const dx = d * 0.5
  const dy = d * 0.25
  const top = `M${x0},${y} L${x0 + dx},${y - dy} L${x1 + dx},${y - dy} L${x1},${y} Z`
  const side = `M${x1},${y} L${x1 + dx},${y - dy} L${x1 + dx},${y + h - dy} L${x1},${y + h} Z`
  const sil = isoSilhouette(cx, y, w, h, d)
  return (
    <>
      <g className="part-body">
        <rect x={x0} y={y} width={w} height={h} fill="var(--surface)" fillOpacity={frontOpacity} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
        <path d={top} fill="var(--surface-hi)" fillOpacity={frontOpacity + 0.12} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
        <path d={side} fill="var(--bg-raised)" fillOpacity={frontOpacity + 0.2} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
        {children}
      </g>
      <g className="part-edges" fill="none" stroke="var(--line-strong)" vectorEffect="non-scaling-stroke">
        <path d={sil} vectorEffect="non-scaling-stroke" />
        <path d={`M${x0},${y} L${x1},${y} M${x1},${y} L${x1},${y + h}`} vectorEffect="non-scaling-stroke" />
      </g>
      <path className="part-glow" d={sil} fill="none" stroke="var(--accent)" strokeWidth={1.5} filter="url(#part-glow-filter)" vectorEffect="non-scaling-stroke" />
    </>
  )
}

/** One deployable solar wing: 3 cell segments + grid */
function SolarWing({ x, y, mirror }: { x: number; y: number; mirror: boolean }) {
  const w = 170
  const h = 120
  const segW = w / 3
  const cells: React.ReactNode[] = []
  for (let i = 1; i < 6; i++) {
    cells.push(<line key={`v${i}`} x1={x + (w / 6) * i} y1={y} x2={x + (w / 6) * i} y2={y + h} stroke="var(--line)" vectorEffect="non-scaling-stroke" />)
  }
  for (let i = 1; i < 4; i++) {
    cells.push(<line key={`h${i}`} x1={x} y1={y + (h / 4) * i} x2={x + w} y2={y + (h / 4) * i} stroke="var(--line)" vectorEffect="non-scaling-stroke" />)
  }
  const boomX1 = mirror ? x + w : x
  const boomX2 = mirror ? x + w + 35 : x - 35
  const outline = `M${x},${y} H${x + w} V${y + h} H${x} Z`
  return (
    <>
      <g className="part-body">
        <line x1={boomX1} y1={y + h / 2} x2={boomX2} y2={y + h / 2} stroke="var(--line-strong)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        <rect x={x} y={y} width={w} height={h} fill="var(--surface)" fillOpacity={0.5} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
        {cells}
        {/* hinge lines between segments */}
        <line x1={x + segW} y1={y - 4} x2={x + segW} y2={y + h + 4} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
        <line x1={x + segW * 2} y1={y - 4} x2={x + segW * 2} y2={y + h + 4} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
      </g>
      <g className="part-edges" fill="none" stroke="var(--line-strong)">
        <path d={outline} vectorEffect="non-scaling-stroke" />
      </g>
      <path className="part-glow" d={outline} fill="none" stroke="var(--accent)" strokeWidth={1.5} filter="url(#part-glow-filter)" vectorEffect="non-scaling-stroke" />
    </>
  )
}

/**
 * The central engineered object. Every part is a <g id={SatPartId} class="sat-part">.
 * Bus front face is semi-transparent so internals read as an x-ray cutaway.
 */
function SatelliteSVGBase() {
  return (
    <svg
      id="satellite"
      viewBox={`0 0 ${SAT_VIEWBOX.w} ${SAT_VIEWBOX.h}`}
      fill="none"
      aria-label="Exploded technical diagram of a satellite"
      style={{ width: '100%', height: '100%' }}
    >
      <defs>
        <filter id="part-glow-filter" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g id="sat-root">
        {/* center axis datum line */}
        <line x1={450} y1={190} x2={450} y2={1000} stroke="var(--line)" strokeDasharray="2 10" vectorEffect="non-scaling-stroke" />

        {/* ---- RADIATORS (behind lower bus) ---- */}
        <g id="sat-radiators" className="sat-part" data-part="sat-radiators">
          <g className="part-body">
            <path d="M250,806 L340,780 L340,796 L250,822 Z" fill="var(--surface-hi)" fillOpacity={0.7} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
            <path d="M650,806 L560,780 L560,796 L650,822 Z" fill="var(--surface-hi)" fillOpacity={0.7} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
            <line x1={340} y1={788} x2={370} y2={775} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
            <line x1={560} y1={788} x2={530} y2={775} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
          </g>
          <g className="part-edges" fill="none" stroke="var(--line-strong)">
            <path d="M250,806 L340,780 L340,796 L250,822 Z" vectorEffect="non-scaling-stroke" />
            <path d="M650,806 L560,780 L560,796 L650,822 Z" vectorEffect="non-scaling-stroke" />
          </g>
          <path className="part-glow" d="M250,806 L340,780 L340,796 L250,822 Z M650,806 L560,780 L560,796 L650,822 Z" fill="none" stroke="var(--accent)" strokeWidth={1.5} filter="url(#part-glow-filter)" vectorEffect="non-scaling-stroke" />
        </g>

        {/* ---- PROPULSION (below bus) ---- */}
        <g id="sat-propulsion" className="sat-part" data-part="sat-propulsion">
          <g className="part-body">
            {/* mount plate */}
            <rect x={385} y={848} width={130} height={12} fill="var(--surface)" fillOpacity={0.8} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
            {/* propellant tank */}
            <circle cx={450} cy={892} r={28} fill="var(--surface)" fillOpacity={0.65} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
            <ellipse cx={450} cy={892} rx={28} ry={9} fill="none" stroke="var(--line)" vectorEffect="non-scaling-stroke" />
            {/* twin hall thruster nozzles */}
            <path d="M403,928 L433,928 L441,966 L395,966 Z" fill="var(--bg-raised)" fillOpacity={0.9} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
            <path d="M467,928 L497,928 L505,966 L459,966 Z" fill="var(--bg-raised)" fillOpacity={0.9} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
            <ellipse cx={418} cy={966} rx={23} ry={6} fill="none" stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
            <ellipse cx={482} cy={966} rx={23} ry={6} fill="none" stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
          </g>
          <g className="part-edges" fill="none" stroke="var(--line-strong)">
            <circle cx={450} cy={892} r={28} vectorEffect="non-scaling-stroke" />
            <path d="M403,928 L433,928 L441,966 L395,966 Z" vectorEffect="non-scaling-stroke" />
            <path d="M467,928 L497,928 L505,966 L459,966 Z" vectorEffect="non-scaling-stroke" />
          </g>
          <path className="part-glow" d="M403,928 L433,928 L441,966 L395,966 Z M467,928 L497,928 L505,966 L459,966 Z" fill="none" stroke="var(--accent)" strokeWidth={1.5} filter="url(#part-glow-filter)" vectorEffect="non-scaling-stroke" />
        </g>

        {/* ---- SOLAR WINGS ---- */}
        <g id="sat-solar-left" className="sat-part" data-part="sat-solar-left">
          <SolarWing x={130} y={645} mirror />
        </g>
        <g id="sat-solar-right" className="sat-part" data-part="sat-solar-right">
          <SolarWing x={600} y={645} mirror={false} />
        </g>

        {/* ---- BUS (x-ray hull) ---- */}
        <g id="sat-bus" className="sat-part" data-part="sat-bus">
          <IsoBox cx={450} y={615} w={230} h={210} d={54} frontOpacity={0.34}>
            {/* MLI blanket seams on the front face */}
            <line x1={335} y1={668} x2={565} y2={668} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
            <line x1={335} y1={722} x2={565} y2={722} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
            <line x1={335} y1={776} x2={565} y2={776} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
          </IsoBox>
        </g>

        {/* ---- INTERNALS (painted over the translucent hull) ---- */}
        <g id="sat-avionics" className="sat-part" data-part="sat-avionics">
          <IsoBox cx={398} y={645} w={68} h={52} d={16} frontOpacity={0.85}>
            <line x1={372} y1={658} x2={424} y2={658} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
            <line x1={372} y1={671} x2={424} y2={671} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
            <line x1={372} y1={684} x2={424} y2={684} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
          </IsoBox>
        </g>

        <g id="sat-star-tracker" className="sat-part" data-part="sat-star-tracker">
          <IsoBox cx={505} y={650} w={36} h={44} d={12} frontOpacity={0.85}>
            <circle cx={505} cy={664} r={9} fill="var(--bg)" stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
            <circle cx={505} cy={664} r={4} fill="none" stroke="var(--line)" vectorEffect="non-scaling-stroke" />
          </IsoBox>
        </g>

        <g id="sat-battery" className="sat-part" data-part="sat-battery">
          <IsoBox cx={398} y={735} w={68} h={60} d={16} frontOpacity={0.85}>
            <line x1={381} y1={735} x2={381} y2={795} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
            <line x1={398} y1={735} x2={398} y2={795} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
            <line x1={415} y1={735} x2={415} y2={795} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
          </IsoBox>
        </g>

        <g id="sat-reaction-wheels" className="sat-part" data-part="sat-reaction-wheels">
          <g className="part-body">
            {[
              [508, 738],
              [544, 762],
              [508, 786],
            ].map(([cx, cy]) => (
              <g key={`${cx}-${cy}`}>
                <circle cx={cx} cy={cy} r={16} fill="var(--surface-hi)" fillOpacity={0.85} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
                <circle cx={cx} cy={cy} r={5} fill="none" stroke="var(--line)" vectorEffect="non-scaling-stroke" />
              </g>
            ))}
          </g>
          <g className="part-edges" fill="none" stroke="var(--line-strong)">
            <circle cx={508} cy={738} r={16} vectorEffect="non-scaling-stroke" />
            <circle cx={544} cy={762} r={16} vectorEffect="non-scaling-stroke" />
            <circle cx={508} cy={786} r={16} vectorEffect="non-scaling-stroke" />
          </g>
          <g className="part-glow" fill="none" stroke="var(--accent)" strokeWidth={1.5} filter="url(#part-glow-filter)">
            <circle cx={508} cy={738} r={16} vectorEffect="non-scaling-stroke" />
            <circle cx={544} cy={762} r={16} vectorEffect="non-scaling-stroke" />
            <circle cx={508} cy={786} r={16} vectorEffect="non-scaling-stroke" />
          </g>
        </g>

        {/* ---- PAYLOAD ---- */}
        <g id="sat-payload" className="sat-part" data-part="sat-payload">
          <IsoBox cx={450} y={480} w={200} h={95} d={44} frontOpacity={0.6}>
            {/* sensor aperture */}
            <circle cx={450} cy={527} r={24} fill="var(--bg)" stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
            <circle cx={450} cy={527} r={13} fill="none" stroke="var(--line)" vectorEffect="non-scaling-stroke" />
            <circle cx={450} cy={527} r={3} fill="var(--line-strong)" stroke="none" />
          </IsoBox>
        </g>

        {/* ---- PHASED ARRAY ---- */}
        <g id="sat-phased-array" className="sat-part" data-part="sat-phased-array">
          <IsoBox cx={450} y={415} w={220} h={28} d={40} frontOpacity={0.7}>
            {/* element grid on the top face */}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <line
                key={i}
                x1={340 + 2.5 + i * 27.5}
                y1={415}
                x2={340 + 2.5 + i * 27.5 + 20}
                y2={405}
                stroke="var(--line)"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </IsoBox>
        </g>

        {/* ---- HIGH-GAIN DISH ---- */}
        <g id="sat-dish" className="sat-part" data-part="sat-dish">
          <g className="part-body">
            {/* mast to payload deck */}
            <line x1={450} y1={330} x2={450} y2={402} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
            {/* bowl */}
            <path d="M330,280 Q450,352 570,280" fill="var(--surface)" fillOpacity={0.4} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
            {/* rim */}
            <ellipse cx={450} cy={280} rx={120} ry={32} fill="var(--surface-hi)" fillOpacity={0.35} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
            <ellipse cx={450} cy={280} rx={78} ry={20} fill="none" stroke="var(--line)" vectorEffect="non-scaling-stroke" />
            {/* feed tripod */}
            <line x1={352} y1={272} x2={450} y2={222} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
            <line x1={548} y1={272} x2={450} y2={222} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
            <line x1={450} y1={296} x2={450} y2={222} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
            <rect x={441} y={206} width={18} height={18} fill="var(--surface-hi)" stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
          </g>
          <g className="part-edges" fill="none" stroke="var(--line-strong)">
            <ellipse cx={450} cy={280} rx={120} ry={32} vectorEffect="non-scaling-stroke" />
            <path d="M330,280 Q450,352 570,280" vectorEffect="non-scaling-stroke" />
          </g>
          <g className="part-glow" fill="none" stroke="var(--accent)" strokeWidth={1.5} filter="url(#part-glow-filter)">
            <ellipse cx={450} cy={280} rx={120} ry={32} vectorEffect="non-scaling-stroke" />
          </g>
        </g>
      </g>
    </svg>
  )
}

export const SatelliteSVG = memo(SatelliteSVGBase)
