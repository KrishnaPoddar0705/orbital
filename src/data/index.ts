import type { Company, Layer, Material, SatComponent, SatPartId, ValueChain } from './types'
import layersJson from './layers.json'
import componentsJson from './components.json'
import companiesJson from './companies.json'
import materialsJson from './materials.json'
import valueChainJson from './valueChain.json'

export const LAYERS = layersJson as Layer[]
export const SAT_COMPONENTS = componentsJson as SatComponent[]
export const COMPANIES = companiesJson as Company[]
export const MATERIALS = materialsJson as Material[]
export const VALUE_CHAIN = valueChainJson as ValueChain

export const layerByIndex = new Map(LAYERS.map((l) => [l.index, l]))
export const layerById = new Map(LAYERS.map((l) => [l.id, l]))
export const componentById = new Map(SAT_COMPONENTS.map((c) => [c.id, c]))
export const companyById = new Map(COMPANIES.map((c) => [c.id, c]))
export const materialById = new Map(MATERIALS.map((m) => [m.id, m]))

export const componentFor = (id: SatPartId): SatComponent => {
  const c = componentById.get(id)
  if (!c) throw new Error(`No component data for ${id}`)
  return c
}

export type { Company, Layer, Material, SatComponent, SatPartId } from './types'
