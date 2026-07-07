import * as THREE from 'three'
import type { SatPartId } from '../data/types'

/**
 * Procedural satellite in the anime.js hero style: very dark warm graphite,
 * cel-banded toon shading, thin dark edge lines, one peach key light doing
 * the talking. Built along +Y (dish up), interior visible through an
 * open-front bus frame so the internals read at home pose.
 */

export interface SatPart {
  group: THREE.Group
  home: THREE.Vector3
  explode: THREE.Vector3
  materials: THREE.Material[]
  lines: THREE.LineSegments[]
  /** local-space point labels attach to */
  labelLocal: THREE.Vector3
}

export interface SatelliteModel {
  root: THREE.Group
  spin: THREE.Group
  parts: Record<SatPartId, SatPart>
}

const EXPLODE: Record<SatPartId, [number, number, number]> = {
  'sat-dish': [0, 2.3, 0],
  'sat-phased-array': [0, 1.55, 0],
  'sat-payload': [0, 0.9, 0],
  'sat-bus': [0, 0, 0],
  'sat-avionics': [-2.0, 0.15, 0.5],
  'sat-star-tracker': [2.0, 0.65, 0.5],
  'sat-battery': [-2.0, -0.55, 0.3],
  'sat-reaction-wheels': [2.0, -0.5, 0.3],
  'sat-solar-left': [-1.7, 0, 0],
  'sat-solar-right': [1.7, 0, 0],
  'sat-radiators': [0, -1.15, 0],
  'sat-propulsion': [0, -1.7, 0],
}

const LABEL_LOCAL: Record<SatPartId, [number, number, number]> = {
  'sat-dish': [1.1, 3.5, 0],
  'sat-phased-array': [0.95, 2.5, 0],
  'sat-payload': [-0.85, 1.75, 0],
  'sat-bus': [1.0, 0.2, 0],
  'sat-avionics': [-0.85, 0.45, 0],
  'sat-star-tracker': [0.75, 0.5, 0],
  'sat-battery': [-0.85, -0.55, 0],
  'sat-reaction-wheels': [0.8, -0.5, 0],
  'sat-solar-left': [-3.4, 0.75, 0],
  'sat-solar-right': [3.4, 0.75, 0],
  'sat-radiators': [-1.3, -0.8, 0],
  'sat-propulsion': [0.55, -2.2, 0],
}

function makeGradientMap(): THREE.DataTexture {
  // 4-band cel ramp: deep shadow, body, lit, hot rim — mids kept dark so
  // only near-facing surfaces catch the peach key (the reference look)
  const data = new Uint8Array([10, 38, 88, 255])
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RedFormat)
  tex.minFilter = THREE.NearestFilter
  tex.magFilter = THREE.NearestFilter
  tex.needsUpdate = true
  return tex
}

const GRAD = makeGradientMap()

type Tone = 'body' | 'dark' | 'bright' | 'inner' | 'accent'
const TONE_COLOR: Record<Tone, number> = {
  body: 0x333330,
  dark: 0x242421,
  bright: 0x42403b,
  inner: 0x121210,
  accent: 0x4f3f26,
}

const EDGE_COLOR = 0x0c0c0a

class PartBuilder {
  group = new THREE.Group()
  materials: THREE.Material[] = []
  lines: THREE.LineSegments[] = []
  private mats = new Map<Tone, THREE.MeshToonMaterial>()
  private lineMat: THREE.LineBasicMaterial

  constructor(id: SatPartId) {
    this.group.name = id
    this.group.userData.partId = id
    this.lineMat = new THREE.LineBasicMaterial({ color: EDGE_COLOR, transparent: true, opacity: 0.85 })
    this.materials.push(this.lineMat)
  }

  private mat(tone: Tone): THREE.MeshToonMaterial {
    let m = this.mats.get(tone)
    if (!m) {
      m = new THREE.MeshToonMaterial({ color: TONE_COLOR[tone], gradientMap: GRAD, transparent: true })
      this.mats.set(tone, m)
      this.materials.push(m)
    }
    return m
  }

  add(
    geo: THREE.BufferGeometry,
    tone: Tone,
    pos: [number, number, number] = [0, 0, 0],
    rot: [number, number, number] = [0, 0, 0],
    edges = false,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(geo, this.mat(tone))
    mesh.position.set(...pos)
    mesh.rotation.set(...rot)
    this.group.add(mesh)
    if (edges) {
      const line = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 24), this.lineMat)
      line.position.copy(mesh.position)
      line.rotation.copy(mesh.rotation)
      this.group.add(line)
      this.lines.push(line)
    }
    return mesh
  }
}

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d)
const cyl = (rt: number, rb: number, h: number, seg = 24) => new THREE.CylinderGeometry(rt, rb, h, seg)
const torus = (r: number, t: number, seg = 32) => new THREE.TorusGeometry(r, t, 10, seg)

/** ring of small blocks — knurling / rib bands, the signature greeble */
function knurl(b: PartBuilder, tone: Tone, r: number, count: number, size: [number, number, number], y: number) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2
    b.add(box(...size), tone, [Math.cos(a) * r, y, Math.sin(a) * r], [0, -a, 0])
  }
}

function buildBus(b: PartBuilder) {
  // open-front frame: interior stays visible at home pose
  b.add(box(2.0, 0.14, 2.0), 'bright', [0, 1.2, 0], [0, 0, 0], true) // top deck
  b.add(box(2.0, 0.14, 2.0), 'dark', [0, -1.2, 0], [0, 0, 0], true) // bottom deck
  for (const [x, z] of [[-0.95, -0.95], [-0.95, 0.95], [0.95, -0.95], [0.95, 0.95]]) {
    b.add(box(0.14, 2.4, 0.14), 'body', [x, 0, z], [0, 0, 0], true)
  }
  b.add(box(2.0, 2.2, 0.1), 'body', [0, 0, -0.97], [0, 0, 0], true) // back wall
  b.add(box(0.1, 2.2, 1.9), 'dark', [-0.97, 0, 0], [0, 0, 0], true) // side walls
  b.add(box(0.1, 2.2, 1.9), 'dark', [0.97, 0, 0], [0, 0, 0], true)
  b.add(box(2.0, 0.5, 0.08), 'body', [0, 0.95, 0.97], [0, 0, 0], true) // front strips (cutaway)
  b.add(box(2.0, 0.5, 0.08), 'body', [0, -0.95, 0.97], [0, 0, 0], true)
  // MLI band + seams
  b.add(box(2.1, 0.24, 2.1), 'accent', [0, -1.05, 0], [0, 0, 0], true)
  // greebles on side walls
  for (let i = 0; i < 4; i++) {
    b.add(box(0.08, 0.32, 0.4), 'bright', [-1.04, 0.6 - i * 0.42, -0.3 + (i % 2) * 0.6])
    b.add(box(0.08, 0.2, 0.55), 'dark', [1.04, 0.5 - i * 0.4, 0.3 - (i % 2) * 0.6])
  }
  // bolts along top deck
  for (let i = 0; i < 6; i++) b.add(cyl(0.045, 0.045, 0.06, 10), 'bright', [-0.8 + i * 0.32, 1.3, 0.85])
}

function buildPayload(b: PartBuilder) {
  b.add(box(1.7, 0.95, 1.55), 'body', [0, 1.8, 0], [0, 0, 0], true)
  b.add(box(1.76, 0.16, 1.6), 'dark', [0, 1.32, 0], [0, 0, 0], true) // base collar
  // main aperture (points +Z)
  b.add(cyl(0.46, 0.5, 0.34, 32), 'dark', [0, 1.8, 0.88], [Math.PI / 2, 0, 0], true)
  b.add(torus(0.47, 0.05), 'bright', [0, 1.8, 1.06])
  b.add(cyl(0.34, 0.34, 0.05, 32), 'inner', [0, 1.8, 1.06], [Math.PI / 2, 0, 0])
  b.add(torus(0.2, 0.025), 'body', [0, 1.8, 1.09])
  // conduits + side sensor
  b.add(cyl(0.05, 0.05, 1.5, 12), 'bright', [0.88, 1.8, 0.3], [0, 0, Math.PI / 2])
  b.add(cyl(0.05, 0.05, 1.5, 12), 'bright', [0.88, 1.55, 0.3], [0, 0, Math.PI / 2])
  b.add(box(0.3, 0.22, 0.34), 'bright', [-0.92, 1.62, -0.3], [0, 0, 0], true)
  knurl(b, 'dark', 0.56, 20, [0.07, 0.1, 0.05], 1.8)
}

function buildArray(b: PartBuilder) {
  b.add(box(1.9, 0.16, 1.3), 'body', [0, 2.52, 0], [0, 0, 0], true)
  b.add(box(1.96, 0.06, 1.36), 'dark', [0, 2.42, 0], [0, 0, 0], true)
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 5; j++) {
      b.add(box(0.16, 0.05, 0.16), 'bright', [-0.79 + i * 0.226, 2.63, -0.44 + j * 0.22])
    }
  }
  b.add(cyl(0.07, 0.07, 0.24, 12), 'dark', [-0.5, 2.3, 0])
  b.add(cyl(0.07, 0.07, 0.24, 12), 'dark', [0.5, 2.3, 0])
}

function buildDish(b: PartBuilder) {
  // parabolic reflector opening up
  const pts: THREE.Vector2[] = []
  for (let i = 0; i <= 14; i++) {
    const r = 0.08 + (i / 14) * 1.05
    pts.push(new THREE.Vector2(r, 0.32 * Math.pow(r / 1.13, 2)))
  }
  const dishGeo = new THREE.LatheGeometry(pts, 40)
  b.add(dishGeo, 'body', [0, 3.45, 0], [0, 0, 0], true)
  const under = new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p.x, p.y - 0.05)), 40)
  b.add(under, 'dark', [0, 3.45, 0])
  b.add(torus(1.13, 0.045), 'bright', [0, 3.77, 0], [Math.PI / 2, 0, 0])
  // radial ribs under the dish
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2
    b.add(box(0.05, 0.07, 0.95), 'dark', [Math.cos(a) * 0.58, 3.42, Math.sin(a) * 0.58], [0, -a + Math.PI / 2, 0])
  }
  // hub + knurled collar
  b.add(cyl(0.3, 0.36, 0.35, 24), 'bright', [0, 3.22, 0], [0, 0, 0], true)
  knurl(b, 'dark', 0.38, 26, [0.06, 0.16, 0.05], 3.16)
  b.add(cyl(0.12, 0.12, 0.5, 12), 'dark', [0, 2.95, 0])
  // feed tripod + horn
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2
    const strut = b.add(cyl(0.022, 0.022, 1.05, 8), 'bright', [Math.cos(a) * 0.5, 3.98, Math.sin(a) * 0.5])
    strut.lookAt(new THREE.Vector3(0, 4.42, 0))
    strut.rotateX(Math.PI / 2)
  }
  b.add(box(0.24, 0.24, 0.24), 'body', [0, 4.42, 0], [0, 0, 0], true)
  b.add(cyl(0.05, 0.13, 0.18, 16), 'inner', [0, 4.27, 0])
}

function buildAvionics(b: PartBuilder) {
  b.add(box(0.72, 0.52, 0.58), 'body', [-0.48, 0.45, 0], [0, 0, 0], true)
  for (let i = 0; i < 6; i++) b.add(box(0.02, 0.4, 0.46), 'bright', [-0.74 + i * 0.105, 0.45, 0.02])
  b.add(cyl(0.045, 0.045, 0.12, 10), 'accent', [-0.32, 0.45, 0.34], [Math.PI / 2, 0, 0])
  b.add(cyl(0.045, 0.045, 0.12, 10), 'accent', [-0.48, 0.3, 0.34], [Math.PI / 2, 0, 0])
}

function buildStarTracker(b: PartBuilder) {
  b.add(box(0.32, 0.12, 0.32), 'dark', [0.52, 0.28, 0.1])
  b.add(cyl(0.16, 0.19, 0.5, 20), 'body', [0.52, 0.55, 0.1], [0.5, 0, -0.35], true)
  b.add(cyl(0.2, 0.16, 0.16, 20), 'dark', [0.63, 0.76, 0.18], [0.5, 0, -0.35])
  b.add(cyl(0.13, 0.13, 0.02, 20), 'inner', [0.66, 0.82, 0.2], [0.5, 0, -0.35])
}

function buildBattery(b: PartBuilder) {
  b.add(box(0.78, 0.62, 0.62), 'dark', [-0.48, -0.55, 0], [0, 0, 0], true)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 2; j++) {
      b.add(cyl(0.11, 0.11, 0.6, 16), 'body', [-0.7 + i * 0.22, -0.53, -0.15 + j * 0.3], [0, 0, 0], i === 1 && j === 1)
    }
  }
  b.add(box(0.8, 0.06, 0.64), 'bright', [-0.48, -0.22, 0])
}

function buildWheels(b: PartBuilder) {
  const spots: [number, number, number, [number, number, number]][] = [
    [0.55, -0.35, 0.12, [0, 0, Math.PI / 2]],
    [0.55, -0.7, 0.12, [0, 0, Math.PI / 2]],
    [0.55, -0.52, -0.3, [Math.PI / 2, 0, 0]],
  ]
  for (const [x, y, z, rot] of spots) {
    b.add(cyl(0.24, 0.24, 0.1, 28), 'body', [x, y, z], rot, true)
    b.add(torus(0.24, 0.035, 28), 'bright', [x, y, z], [rot[0] === 0 ? 0 : Math.PI / 2, rot[2] === 0 ? 0 : Math.PI / 2, 0])
    b.add(cyl(0.06, 0.06, 0.16, 12), 'dark', [x, y, z], rot)
  }
}

function buildRadiators(b: PartBuilder) {
  for (const side of [-1, 1]) {
    b.add(box(0.06, 1.05, 0.95), 'bright', [side * 1.3, -0.62, 0], [0, 0, side * -0.28], true)
    for (let i = 0; i < 5; i++) {
      b.add(box(0.03, 0.95, 0.05), 'dark', [side * (1.3 + 0.035), -0.62 + 0, -0.38 + i * 0.19], [0, 0, side * -0.28])
    }
    b.add(cyl(0.035, 0.035, 0.45, 8), 'dark', [side * 1.1, -0.35, 0], [0, 0, Math.PI / 2])
  }
}

function buildPropulsion(b: PartBuilder) {
  b.add(box(1.6, 0.14, 1.6), 'dark', [0, -1.42, 0], [0, 0, 0], true)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    b.add(cyl(0.04, 0.04, 0.08, 8), 'bright', [Math.cos(a) * 0.68, -1.36, Math.sin(a) * 0.68])
  }
  b.add(new THREE.SphereGeometry(0.5, 28, 20), 'body', [0, -1.85, 0], [0, 0, 0], true)
  b.add(torus(0.5, 0.035), 'dark', [0, -1.85, 0], [Math.PI / 2, 0, 0])
  for (const x of [-0.45, 0.45]) {
    b.add(box(0.2, 0.16, 0.2), 'bright', [x, -2.28, 0], [0, 0, 0], true)
    const nozzlePts: THREE.Vector2[] = []
    for (let i = 0; i <= 10; i++) {
      const f = i / 10
      nozzlePts.push(new THREE.Vector2(0.1 + 0.24 * f * f, -f * 0.5))
    }
    b.add(new THREE.LatheGeometry(nozzlePts, 26), 'dark', [x, -2.35, 0], [0, 0, 0], true)
    b.add(torus(0.335, 0.025, 26), 'bright', [x, -2.85, 0], [Math.PI / 2, 0, 0])
    b.add(cyl(0.3, 0.08, 0.44, 26), 'inner', [x, -2.63, 0])
  }
}

function buildWing(b: PartBuilder, side: 1 | -1) {
  b.add(cyl(0.05, 0.05, 0.85, 10), 'bright', [side * 1.45, 0.75, 0], [0, 0, Math.PI / 2])
  b.add(box(0.1, 0.3, 0.2), 'dark', [side * 1.06, 0.75, 0], [0, 0, 0], true)
  for (let s = 0; s < 3; s++) {
    const cx = side * (2.0 + s * 1.1)
    b.add(box(1.04, 0.045, 1.6), 'dark', [cx, 0.75, 0], [0, 0, 0], true)
    // raised cells
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 4; j++) {
        b.add(box(0.28, 0.02, 0.34), 'body', [cx - 0.34 + i * 0.34, 0.78, -0.57 + j * 0.38])
      }
    }
    if (s < 2) b.add(cyl(0.035, 0.035, 1.5, 8), 'bright', [side * (2.55 + s * 1.1), 0.75, 0], [Math.PI / 2, 0, 0])
  }
}

const BUILDERS: Record<SatPartId, (b: PartBuilder) => void> = {
  'sat-bus': buildBus,
  'sat-payload': buildPayload,
  'sat-phased-array': buildArray,
  'sat-dish': buildDish,
  'sat-avionics': buildAvionics,
  'sat-star-tracker': buildStarTracker,
  'sat-battery': buildBattery,
  'sat-reaction-wheels': buildWheels,
  'sat-radiators': buildRadiators,
  'sat-propulsion': buildPropulsion,
  'sat-solar-left': (b) => buildWing(b, -1),
  'sat-solar-right': (b) => buildWing(b, 1),
}

export function buildSatellite(): SatelliteModel {
  const root = new THREE.Group()
  const spin = new THREE.Group()
  root.add(spin)
  root.rotation.z = -0.16
  root.rotation.x = 0.1

  const parts = {} as Record<SatPartId, SatPart>
  for (const id of Object.keys(BUILDERS) as SatPartId[]) {
    const b = new PartBuilder(id)
    BUILDERS[id](b)
    spin.add(b.group)
    parts[id] = {
      group: b.group,
      home: new THREE.Vector3(0, 0, 0),
      explode: new THREE.Vector3(...EXPLODE[id]),
      materials: b.materials,
      lines: b.lines,
      labelLocal: new THREE.Vector3(...LABEL_LOCAL[id]),
    }
  }
  // center the stack visually (dish tip ~4.5, nozzles ~-2.9)
  spin.position.y = -0.8
  return { root, spin, parts }
}
