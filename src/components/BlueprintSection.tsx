import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { animate, stagger, svg, utils, type JSAnimation } from 'animejs'
import { SatelliteSVG } from '../satellite/SatelliteSVG'
import { ALL_PART_IDS, SAT_PARTS, SAT_VIEWBOX } from '../satellite/partIds'
import { componentFor } from '../data'
import type { SatPartId } from '../data/types'
import { prefersReducedMotion } from '../animation/constants'

/** plausible unit masses, kg — annotation layer for the part files */
const MASS_KG: Record<SatPartId, number> = {
  'sat-bus': 280,
  'sat-solar-left': 62,
  'sat-solar-right': 62,
  'sat-dish': 45,
  'sat-phased-array': 38,
  'sat-payload': 310,
  'sat-propulsion': 187,
  'sat-reaction-wheels': 24,
  'sat-star-tracker': 6,
  'sat-battery': 74,
  'sat-radiators': 32,
  'sat-avionics': 22,
}

const BUDGET = [
  { label: 'PAYLOAD', kg: 310, color: '#e8a06a' },
  { label: 'STRUCTURE', kg: 312, color: '#8a8a80' },
  { label: 'POWER', kg: 198, color: '#d9a13b' },
  { label: 'PROPULSION', kg: 187, color: '#7d8a5e' },
  { label: 'COMMS', kg: 83, color: '#9a86c9' },
  { label: 'GNC + C&DH', kg: 52, color: '#6ea3a1' },
]
const TOTAL_KG = BUDGET.reduce((s, b) => s + b.kg, 0)

/** static exploded pose for the paper drawing */
const explodedCss = ALL_PART_IDS.map(
  (id) => `.bp ${SAT_PARTS[id].selector} { transform: translate(${SAT_PARTS[id].exploded.x}px, ${SAT_PARTS[id].exploded.y}px); }`,
).join('\n')

/** exploded-space anchor for motion overlays */
const ex = (id: SatPartId) => SAT_PARTS[id].exploded

const WHEELS: [number, number][] = [
  [508 + ex('sat-reaction-wheels').x, 738 + ex('sat-reaction-wheels').y],
  [544 + ex('sat-reaction-wheels').x, 762 + ex('sat-reaction-wheels').y],
  [508 + ex('sat-reaction-wheels').x, 786 + ex('sat-reaction-wheels').y],
]
const NOZZLES: number[] = [418, 482]
const NOZZLE_Y = 966 + ex('sat-propulsion').y

const partFromEvent = (e: ReactPointerEvent): SatPartId | null => {
  const el = (e.target as Element).closest?.('[data-part]') as HTMLElement | null
  return (el?.dataset.part as SatPartId) ?? null
}

/**
 * The 2D counterpart to the hero render: the same vehicle as pure line art
 * on warm paper, statically exploded and ALIVE — wheels spin, the datum
 * line flows, the dish rim sweeps, thrusters breathe. Hover any part or
 * callout for its function record.
 */
export function BlueprintSection() {
  const ref = useRef<HTMLElement>(null)
  const played = useRef(false)
  const [hovered, setHovered] = useState<SatPartId | null>(null)
  const [pinned, setPinned] = useState<SatPartId | null>(null)
  const focusId = hovered ?? pinned
  const focus = focusId ? componentFor(focusId) : null

  // reflect hover on the drawing itself
  useEffect(() => {
    if (!hovered || !ref.current) return
    const el = ref.current.querySelector(`#${hovered}`)
    el?.classList.add('bp-hot')
    return () => el?.classList.remove('bp-hot')
  }, [hovered])

  useEffect(() => {
    const root = ref.current
    if (!root || prefersReducedMotion()) return
    const edges = root.querySelectorAll<SVGPathElement>(
      '.part-edges path, .part-edges circle, .part-edges ellipse, .bp-callout-path',
    )
    const fades = root.querySelectorAll('.bp-callout-text, .bp-fade')
    utils.set(fades, { opacity: 0 })
    const loops: JSAnimation[] = []

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || played.current) return
        played.current = true
        const drawables = svg.createDrawable(edges)
        animate(drawables, { draw: ['0 0', '0 1'], duration: 1300, ease: 'inOutQuad', delay: stagger(18) })
        animate(fades, { opacity: [0, 1], duration: 700, ease: 'outQuad', delay: stagger(35, { start: 500 }) })

        // ---- the drawing comes alive ----
        loops.push(
          animate('.bp-wheel', { rotate: 360, duration: 3600, ease: 'linear', loop: true }),
          animate('.bp-dish-ring', { strokeDashoffset: [0, -64], duration: 2400, ease: 'linear', loop: true }),
          animate('.bp-axis-flow', { strokeDashoffset: [0, -60], duration: 2000, ease: 'linear', loop: true }),
          animate('.bp-exhaust', {
            opacity: [0.12, 0.7],
            translateY: [0, 7],
            duration: 700,
            ease: 'inOutSine',
            loop: true,
            alternate: true,
            delay: stagger(160),
          }),
          animate('.bp-scan', {
            translateX: [0, 170],
            duration: 3600,
            ease: 'inOutSine',
            loop: true,
            alternate: true,
          }),
        )
        io.disconnect()
      },
      { threshold: 0.25 },
    )
    io.observe(root)
    return () => {
      io.disconnect()
      loops.forEach((l) => l.revert())
    }
  }, [])

  return (
    <section ref={ref} id="blueprint" className="bp relative z-20 overflow-hidden border-t border-line">
      <style>{explodedCss}</style>
      <div className="relative mx-auto max-w-[1500px] px-[5vw] py-24">
        <div className="max-w-[420px]">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: '#8c6a1d' }}>
            DWG NO. ORB-1200 / REV C — LIVE MECHANISM VIEW
          </span>
          <h2 className="display-head mt-3 text-[34px] leading-[1.05]" style={{ color: '#2e2e2a' }}>
            THE COMPONENT STACK
          </h2>
          <p className="bp-fade mt-4 font-mono text-[12px] leading-[1.8]" style={{ color: '#6b6b63' }}>
            Every subsystem of the vehicle, drawn to its part file. Wheels spin, thrusters breathe — hover any
            part or callout for its function record; click to pin it.
          </p>
        </div>

        {/* function record card */}
        <div
          className={`absolute left-[5vw] top-[340px] z-10 w-[320px] rounded-lg p-5 transition-opacity duration-300 ${
            focus ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
          style={{ background: '#1b1b18', boxShadow: '0 18px 50px rgba(20,20,15,0.35)' }}
          aria-hidden={!focus}
        >
          {focus && (
            <>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[10px] tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
                  {focus.index}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em]" style={{ color: 'rgba(232,234,240,0.45)' }}>
                  {pinned === focusId ? 'PINNED — CLICK PART TO RELEASE' : 'FUNCTION RECORD'}
                </span>
              </div>
              <h3 className="display-head mt-1 text-[15px] text-ink">{focus.name}</h3>
              <p className="mt-2 font-mono text-[10.5px] leading-[1.7]" style={{ color: 'rgba(232,234,240,0.65)' }}>
                {focus.description}
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t pt-2" style={{ borderColor: 'rgba(232,234,240,0.14)' }}>
                {focus.stats.map((s) => (
                  <div key={s.label}>
                    <div className="font-mono text-[10.5px] text-ink">{s.value}</div>
                    <div className="mt-[2px] text-[7.5px] uppercase tracking-[0.12em]" style={{ color: 'rgba(232,234,240,0.4)' }}>
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div
          className="relative mx-auto -mt-10 w-[min(56vw,680px)]"
          style={{ aspectRatio: '900 / 1100' }}
          onPointerOver={(e) => setHovered(partFromEvent(e))}
          onPointerLeave={() => setHovered(null)}
          onClick={(e) => {
            const part = partFromEvent(e as unknown as ReactPointerEvent)
            if (part) setPinned(part === pinned ? null : part)
          }}
        >
          <SatelliteSVG />
          {/* callouts + living-mechanism overlay */}
          <svg viewBox={`0 0 ${SAT_VIEWBOX.w} ${SAT_VIEWBOX.h}`} className="pointer-events-none absolute inset-0 h-full w-full">
            {/* flowing datum axis */}
            <line className="bp-axis-flow" x1={450} y1={130} x2={450} y2={1075} stroke="#8a8a7e" strokeOpacity={0.5} strokeDasharray="3 12" vectorEffect="non-scaling-stroke" />
            {/* dish rim sweep */}
            <ellipse className="bp-dish-ring" cx={450} cy={280 + ex('sat-dish').y} rx={120} ry={32} fill="none" stroke="#b06f10" strokeOpacity={0.55} strokeDasharray="7 9" vectorEffect="non-scaling-stroke" />
            {/* spinning reaction wheels */}
            {WHEELS.map(([cx, cy], i) => (
              <g key={i} transform={`translate(${cx} ${cy})`}>
                <g className="bp-wheel">
                  <line x1={-13} y1={0} x2={13} y2={0} stroke="#55554d" vectorEffect="non-scaling-stroke" />
                  <line x1={0} y1={-13} x2={0} y2={13} stroke="#55554d" vectorEffect="non-scaling-stroke" />
                </g>
              </g>
            ))}
            {/* thruster exhaust */}
            {NOZZLES.map((nx) =>
              [-10, 0, 10].map((off) => (
                <line
                  key={`${nx}-${off}`}
                  className="bp-exhaust"
                  x1={nx + off}
                  y1={NOZZLE_Y + 12}
                  x2={nx + off}
                  y2={NOZZLE_Y + 26 + (off === 0 ? 8 : 0)}
                  stroke="#b06f10"
                  strokeOpacity={0.6}
                  vectorEffect="non-scaling-stroke"
                />
              )),
            )}
            {/* solar wing scan lines */}
            <g transform={`translate(${130 + ex('sat-solar-left').x} 0)`}>
              <line className="bp-scan" x1={0} y1={645} x2={0} y2={765} stroke="#b06f10" strokeOpacity={0.35} vectorEffect="non-scaling-stroke" />
            </g>
            <g transform={`translate(${600 + ex('sat-solar-right').x} 0)`}>
              <line className="bp-scan" x1={0} y1={645} x2={0} y2={765} stroke="#b06f10" strokeOpacity={0.35} vectorEffect="non-scaling-stroke" />
            </g>

            {/* static callouts */}
            {ALL_PART_IDS.map((id) => {
              const spec = SAT_PARTS[id]
              const comp = componentFor(id)
              const ax = spec.labelAnchor.x + spec.exploded.x
              // lift rows that would collide with neighbouring callouts
              const dy = id === 'sat-avionics' ? -52 : id === 'sat-star-tracker' ? -26 : 0
              const ay = spec.labelAnchor.y + spec.exploded.y + dy
              const right = spec.labelSide === 'right'
              const mid = ax + (right ? 30 : -30)
              const endX = right ? Math.min(ax + 110, 894) : Math.max(ax - 110, 6)
              const hot = focusId === id
              return (
                <g key={id} className={`bp-callout ${hot ? 'bp-hot' : ''}`} data-part={id}>
                  {/* invisible fat hit area along the label row */}
                  <rect
                    x={Math.min(endX, mid) - 8}
                    y={ay - 34}
                    width={Math.abs(endX - mid) + 16}
                    height={34}
                    fill="transparent"
                    stroke="none"
                  />
                  <path
                    className="bp-callout-path"
                    d={`M${ax},${ay} L${mid},${ay} L${mid},${ay - 16} L${endX},${ay - 16}`}
                    fill="none"
                    stroke="#55554d"
                    strokeWidth={1}
                    vectorEffect="non-scaling-stroke"
                  />
                  <g className="bp-callout-text">
                    <circle cx={ax} cy={ay} r={2.4} fill="#c07f16" />
                    <text
                      x={endX}
                      y={ay - 22}
                      textAnchor={right ? 'end' : 'start'}
                      fontSize={11}
                      letterSpacing={1.2}
                      fill="#4a4a42"
                      fontFamily="var(--font-mono)"
                    >
                      <tspan fill="#a06a10">{comp.index}</tspan>
                      <tspan dx={6}>{comp.name}</tspan>
                    </text>
                    <text
                      x={endX}
                      y={ay - 8}
                      textAnchor={right ? 'end' : 'start'}
                      fontSize={9.5}
                      letterSpacing={1.4}
                      fill="#8a8a7e"
                      fontFamily="var(--font-mono)"
                    >
                      {MASS_KG[id]} KG
                    </text>
                  </g>
                </g>
              )
            })}
          </svg>
        </div>

        {/* mass budget card — the dark instrument on paper */}
        <div className="bp-fade absolute bottom-16 right-[5vw] w-[360px] rounded-lg p-5" style={{ background: '#1b1b18', boxShadow: '0 18px 50px rgba(20,20,15,0.35)' }}>
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink">Vehicle mass budget</span>
            <span className="font-mono text-[13px] text-ink">{TOTAL_KG.toLocaleString()} KG</span>
          </div>
          <div className="mt-3 flex h-[9px] w-full overflow-hidden rounded-full">
            {BUDGET.map((b) => (
              <div key={b.label} style={{ width: `${(b.kg / TOTAL_KG) * 100}%`, background: b.color }} />
            ))}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-x-3 gap-y-[6px]">
            {BUDGET.map((b) => (
              <div key={b.label} className="flex items-center gap-[6px]">
                <span className="h-[6px] w-[6px] rounded-full" style={{ background: b.color }} />
                <span className="font-mono text-[8.5px] uppercase tracking-[0.1em]" style={{ color: 'rgba(232,234,240,0.6)' }}>
                  {b.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
