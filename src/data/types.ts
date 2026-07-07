export type LayerId =
  | 'raw-materials'
  | 'components'
  | 'spacecraft-systems'
  | 'launch-infra'
  | 'ground-infra'
  | 'data-services'
  | 'end-markets'
  | 'companies'

export type SatPartId =
  | 'sat-bus'
  | 'sat-solar-left'
  | 'sat-solar-right'
  | 'sat-dish'
  | 'sat-phased-array'
  | 'sat-propulsion'
  | 'sat-reaction-wheels'
  | 'sat-star-tracker'
  | 'sat-battery'
  | 'sat-radiators'
  | 'sat-payload'
  | 'sat-avionics'

export interface LayerMetric {
  label: string
  value: string
  unit?: string
}

export interface Layer {
  id: LayerId
  index: number // 1..8, rendered "01".."08"
  name: string
  tagline: string
  narrative: string
  satPartIds: SatPartId[]
  metrics: LayerMetric[]
  companyIds: string[]
  materialIds?: string[]
}

export interface SatComponent {
  id: SatPartId
  name: string
  index: string // micro-label index, e.g. "A-04"
  layerIds: LayerId[]
  description: string
  materials: string[] // material ids
  keySuppliers: string[] // company ids
  stats: { label: string; value: string }[]
}

export interface Company {
  id: string
  name: string
  ticker?: string
  segments: LayerId[]
  hq: string
  founded: number
  blurb: string
  flagship: string
}

export interface Material {
  id: string
  name: string
  class: 'metal' | 'composite' | 'semiconductor' | 'propellant' | 'other'
  usedIn: SatPartId[]
  note: string
}

export interface ValueChainNode {
  id: string
  label: string
  layerId: LayerId
  x: number // hand-laid coords in map viewBox units (0..1200)
  y: number // (0..600)
  kind: 'material' | 'component' | 'system' | 'infra' | 'service' | 'market'
  /** what this stage does, one plain sentence */
  fn: string
  /** market size / economics note */
  market: string
  /** the choke point that constrains this stage */
  bottleneck: string
  industries: string[]
  companyIds: string[]
}

export interface ValueChainEdge {
  from: string
  to: string
}

export interface ValueChain {
  nodes: ValueChainNode[]
  edges: ValueChainEdge[]
}
