import type { SatPartId } from '../data/types'

export interface SatPartSpec {
  selector: string
  /** translate offset (SVG units) applied when this part is exploded */
  exploded: { x: number; y: number }
  /** where a leader line attaches, in SVG viewBox coords, at home position */
  labelAnchor: { x: number; y: number }
  /** which side of the stage the label text sits on */
  labelSide: 'left' | 'right'
}

export const SAT_VIEWBOX = { w: 900, h: 1100 }

export const SAT_PARTS: Record<SatPartId, SatPartSpec> = {
  'sat-dish': {
    selector: '#sat-dish',
    exploded: { x: 0, y: -120 },
    labelAnchor: { x: 566, y: 278 },
    labelSide: 'right',
  },
  'sat-phased-array': {
    selector: '#sat-phased-array',
    exploded: { x: 0, y: -70 },
    labelAnchor: { x: 578, y: 424 },
    labelSide: 'right',
  },
  'sat-payload': {
    selector: '#sat-payload',
    exploded: { x: 0, y: -38 },
    labelAnchor: { x: 350, y: 527 },
    labelSide: 'left',
  },
  'sat-bus': {
    selector: '#sat-bus',
    exploded: { x: 0, y: 0 },
    labelAnchor: { x: 590, y: 680 },
    labelSide: 'right',
  },
  'sat-avionics': {
    selector: '#sat-avionics',
    exploded: { x: -175, y: -20 },
    labelAnchor: { x: 364, y: 672 },
    labelSide: 'left',
  },
  'sat-star-tracker': {
    selector: '#sat-star-tracker',
    exploded: { x: 175, y: -55 },
    labelAnchor: { x: 526, y: 668 },
    labelSide: 'right',
  },
  'sat-battery': {
    selector: '#sat-battery',
    exploded: { x: -175, y: 50 },
    labelAnchor: { x: 364, y: 766 },
    labelSide: 'left',
  },
  'sat-reaction-wheels': {
    selector: '#sat-reaction-wheels',
    exploded: { x: 175, y: 35 },
    labelAnchor: { x: 552, y: 762 },
    labelSide: 'right',
  },
  'sat-solar-left': {
    selector: '#sat-solar-left',
    exploded: { x: -75, y: 0 },
    labelAnchor: { x: 138, y: 652 },
    labelSide: 'left',
  },
  'sat-solar-right': {
    selector: '#sat-solar-right',
    exploded: { x: 75, y: 0 },
    labelAnchor: { x: 762, y: 652 },
    labelSide: 'right',
  },
  'sat-radiators': {
    selector: '#sat-radiators',
    exploded: { x: 0, y: 62 },
    labelAnchor: { x: 252, y: 796 },
    labelSide: 'left',
  },
  'sat-propulsion': {
    selector: '#sat-propulsion',
    exploded: { x: 0, y: 115 },
    labelAnchor: { x: 494, y: 930 },
    labelSide: 'right',
  },
}

export const ALL_PART_IDS = Object.keys(SAT_PARTS) as SatPartId[]
