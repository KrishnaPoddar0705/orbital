import { useEffect, useRef, useState } from 'react'
import { animate, stagger, svg, utils } from 'animejs'
import { VALUE_CHAIN, companyById } from '../data'
import type { ValueChainNode } from '../data/types'
import { orbitalStore } from '../state/orbitalStore'
import { prefersReducedMotion } from '../animation/constants'
import { Frame } from './chrome/Frame'

const NODE_W = 150
const NODE_H = 34

const COLUMN_HEADS: { x: number; label: string }[] = [
  { x: 90, label: '01 MATERIALS' },
  { x: 265, label: '02 COMPONENTS' },
  { x: 445, label: '03 SPACECRAFT' },
  { x: 620, label: '04 LAUNCH' },
  { x: 790, label: '05 GROUND' },
  { x: 960, label: '06 DATA' },
  { x: 1125, label: '07 MARKETS' },
]

const KIND_LABEL: Record<ValueChainNode['kind'], string> = {
  material: 'RAW INPUT',
  component: 'COMPONENT STAGE',
  system: 'SYSTEM STAGE',
  infra: 'INFRASTRUCTURE',
  service: 'SERVICE LAYER',
  market: 'END MARKET',
}

/** Hand-laid value-chain flow; every node opens an intelligence record */
export function ValueChainMap() {
  const ref = useRef<SVGSVGElement>(null)
  const played = useRef(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = VALUE_CHAIN.nodes.find((n) => n.id === selectedId) ?? null

  useEffect(() => {
    const root = ref.current
    if (!root) return
    const edges = root.querySelectorAll<SVGPathElement>('.vc-edge')
    const nodes = root.querySelectorAll('.vc-node')
    if (prefersReducedMotion()) return

    utils.set(nodes, { opacity: 0 })
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || played.current) return
        played.current = true
        const drawables = svg.createDrawable(edges)
        animate(drawables, { draw: ['0 0', '0 1'], duration: 1000, ease: 'inOutQuad', delay: stagger(28) })
        animate(nodes, { opacity: [0, 1], duration: 700, ease: 'outExpo', delay: stagger(30) })
        io.disconnect()
      },
      { threshold: 0.35 },
    )
    io.observe(root)
    return () => io.disconnect()
  }, [])

  const nodeById = new Map(VALUE_CHAIN.nodes.map((n) => [n.id, n]))
  // edges touching the selected node light up
  const litEdges = new Set(
    VALUE_CHAIN.edges
      .map((e, i) => (selectedId && (e.from === selectedId || e.to === selectedId) ? i : -1))
      .filter((i) => i >= 0),
  )

  return (
    <section id="value-chain" className="relative z-20 border-t border-line bg-bg px-[4vw] py-24">
      <div className="flex items-baseline justify-between">
        <div>
          <span className="micro-index">SYS.MAP</span>
          <h2 className="display-head mt-2 text-[26px] text-ink">VALUE CHAIN</h2>
          <p className="micro-label mt-2">MATERIAL FLOW, LEFT TO RIGHT — SELECT ANY NODE FOR ITS RECORD</p>
        </div>
        <span className="micro-label hidden md:block">19 NODES · 24 EDGES</span>
      </div>

      <div className="mt-10 flex flex-col gap-8 lg:flex-row">
        <div className="min-w-0 flex-1 overflow-x-auto">
          <svg ref={ref} viewBox="0 0 1240 600" className="min-w-[900px]" aria-label="Space sector value chain map">
            {COLUMN_HEADS.map((c) => (
              <text key={c.label} x={c.x} y={38} textAnchor="middle" fontSize={10} letterSpacing={2} fill="var(--text-faint)" fontFamily="var(--font-mono)">
                {c.label}
              </text>
            ))}

            {VALUE_CHAIN.edges.map((e, i) => {
              const a = nodeById.get(e.from)!
              const b = nodeById.get(e.to)!
              const x1 = a.x + NODE_W / 2
              const x2 = b.x - NODE_W / 2
              const mid = (x1 + x2) / 2
              return (
                <path
                  key={i}
                  className="vc-edge"
                  d={`M${x1},${a.y} L${mid},${a.y} L${mid},${b.y} L${x2},${b.y}`}
                  fill="none"
                  stroke={litEdges.has(i) ? 'var(--accent-dim)' : 'var(--line)'}
                  vectorEffect="non-scaling-stroke"
                />
              )
            })}

            {VALUE_CHAIN.nodes.map((n) => {
              const active = n.id === selectedId
              return (
                <g
                  key={n.id}
                  className="vc-node cursor-pointer"
                  onClick={() => setSelectedId(active ? null : n.id)}
                  role="button"
                  aria-label={`${n.label} record`}
                >
                  <rect
                    x={n.x - NODE_W / 2}
                    y={n.y - NODE_H / 2}
                    width={NODE_W}
                    height={NODE_H}
                    fill={active ? 'var(--surface-hi)' : 'var(--surface)'}
                    fillOpacity={active ? 0.95 : 0.7}
                    stroke={active ? 'var(--accent)' : n.kind === 'market' ? 'var(--accent-dim)' : 'var(--line-strong)'}
                    vectorEffect="non-scaling-stroke"
                    className="vc-node-rect"
                  />
                  {(n.kind === 'market' || active) && <circle cx={n.x - NODE_W / 2 + 10} cy={n.y} r={2.4} fill="var(--accent)" />}
                  <text
                    x={n.kind === 'market' || active ? n.x + 6 : n.x}
                    y={n.y + 3.5}
                    textAnchor="middle"
                    fontSize={10}
                    letterSpacing={1.2}
                    fill={active ? 'var(--text)' : 'var(--text-dim)'}
                    fontFamily="var(--font-mono)"
                  >
                    {n.label}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        {/* node intelligence record */}
        <aside className="w-full shrink-0 lg:w-[340px]">
          <Frame className="min-h-[380px] p-5">
            {!selected && (
              <div className="flex h-full min-h-[340px] flex-col items-start justify-center gap-3">
                <span className="micro-index">SYS.MAP / RECORD</span>
                <p className="micro-label leading-relaxed">
                  SELECT A NODE TO OPEN ITS RECORD — FUNCTION, MARKET, BOTTLENECK, INDUSTRIES AND OPERATORS.
                </p>
              </div>
            )}
            {selected && (
              <div key={selected.id}>
                <div className="flex items-baseline justify-between">
                  <span className="micro-index">{KIND_LABEL[selected.kind]}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="micro-label border border-line px-2 py-[3px] transition-colors hover:border-accent hover:text-ink"
                  >
                    CLOSE
                  </button>
                </div>
                <h3 className="display-head mt-2 text-[19px] text-ink">{selected.label}</h3>

                <div className="mt-4 border-t border-line pt-3">
                  <span className="micro-label">FUNCTION</span>
                  <p className="mt-1 text-[11.5px] leading-[1.7] text-ink-dim">{selected.fn}</p>
                </div>
                <div className="mt-3">
                  <span className="micro-label">MARKET</span>
                  <p className="mt-1 text-[11.5px] leading-[1.7] text-ink-dim">{selected.market}</p>
                </div>
                <div className="mt-3">
                  <span className="micro-label" style={{ color: 'var(--accent)' }}>
                    BOTTLENECK
                  </span>
                  <p className="mt-1 text-[11.5px] leading-[1.7] text-ink-dim">{selected.bottleneck}</p>
                </div>

                <div className="mt-4 border-t border-line pt-3">
                  <span className="micro-label">INDUSTRIES</span>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {selected.industries.map((ind) => (
                      <span key={ind} className="border border-line px-[6px] py-[3px] text-[9px] uppercase tracking-[0.1em] text-ink-dim">
                        {ind}
                      </span>
                    ))}
                  </div>
                </div>

                {selected.companyIds.length > 0 && (
                  <div className="mt-3">
                    <span className="micro-label">OPERATORS</span>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {selected.companyIds.map((id) => {
                        const c = companyById.get(id)
                        return c ? (
                          <button
                            key={id}
                            type="button"
                            onClick={() => orbitalStore.set({ overlayCompanyId: id })}
                            className="border border-line px-[7px] py-[4px] text-[9.5px] uppercase tracking-[0.1em] text-ink-dim transition-colors hover:border-accent hover:text-ink"
                          >
                            {c.name}
                          </button>
                        ) : null
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </Frame>
        </aside>
      </div>
    </section>
  )
}
