import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { buildSatellite } from './satelliteModel'
import { POSES, SCENE_POSE } from './poses'
import { componentFor, layerByIndex } from '../data'
import type { SatPartId } from '../data/types'
import { ALL_PART_IDS } from '../satellite/partIds'
import { orbitalStore } from '../state/orbitalStore'

const HERO_CALLOUTS: SatPartId[] = ['sat-dish', 'sat-solar-right', 'sat-propulsion']
const MAX_CALLOUTS = 6

/**
 * The cinematic hero render: cel-shaded satellite, peach key light, slow spin.
 * anime.js drives POSES/SCENE_POSE; this component only reads them per frame.
 * Labels are DOM nodes projected from part anchors every frame.
 */
export function SatelliteScene3D() {
  const hostRef = useRef<HTMLDivElement>(null)
  const labelHostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    const labelHost = labelHostRef.current
    if (!host || !labelHost) return

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    // absolute + 100% CSS size: the canvas must never drive host layout,
    // or the ResizeObserver feedback loop grows it without bound
    Object.assign(renderer.domElement.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      display: 'block',
    })
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)

    const model = buildSatellite()
    scene.add(model.root)

    // the peach key — the entire look lives in this light
    const key = new THREE.DirectionalLight(0xffc9a0, 1.7)
    key.position.set(-6, 9, 5)
    scene.add(key)
    const ambient = new THREE.AmbientLight(0x2c2b28, 0.55)
    scene.add(ambient)
    const fill = new THREE.DirectionalLight(0x4a5568, 0.15)
    fill.position.set(5, -4, -6)
    scene.add(fill)

    const resize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    // ---------- labels ----------
    let labelIds: SatPartId[] = []
    const labelEls = new Map<SatPartId, HTMLDivElement>()
    const syncLabelSet = () => {
      const { activeLayer, bootDone } = orbitalStore.get()
      const layer = layerByIndex.get(activeLayer)
      const ids = layer ? layer.satPartIds.slice(0, MAX_CALLOUTS) : bootDone ? HERO_CALLOUTS : []
      if (ids.join() === labelIds.join()) return
      labelIds = ids
      labelHost.innerHTML = ''
      labelEls.clear()
      for (const id of ids) {
        const comp = componentFor(id)
        const el = document.createElement('div')
        el.className = 'sat3d-label'
        el.innerHTML = `<span class="sat3d-dot"></span><span class="sat3d-text"><b>${comp.index}</b> ${comp.name}</span>`
        labelHost.appendChild(el)
        labelEls.set(id, el)
      }
    }
    const unsubscribe = orbitalStore.subscribe(syncLabelSet)
    syncLabelSet()

    // ---------- picking + drag-orbit ----------
    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const pick = (e: PointerEvent | MouseEvent): SatPartId | null => {
      const r = host.getBoundingClientRect()
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      raycaster.setFromCamera(ndc, camera)
      const hit = raycaster.intersectObjects(model.spin.children, true)[0]
      let obj: THREE.Object3D | null = hit?.object ?? null
      while (obj && !obj.userData.partId) obj = obj.parent
      return (obj?.userData.partId as SatPartId) ?? null
    }

    const BASE_PITCH = model.root.rotation.x
    let dragging = false
    let dragMoved = false
    let lastX = 0
    let lastY = 0
    let downX = 0
    let downY = 0
    let lastInteract = -Infinity

    const onDown = (e: PointerEvent) => {
      dragging = true
      dragMoved = false
      lastX = downX = e.clientX
      lastY = downY = e.clientY
      lastInteract = performance.now()
    }
    const onMove = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - lastX
        const dy = e.clientY - lastY
        lastX = e.clientX
        lastY = e.clientY
        if (!dragMoved && Math.hypot(e.clientX - downX, e.clientY - downY) > 4) dragMoved = true
        if (!dragMoved) return
        host.setPointerCapture?.(e.pointerId)
        // yaw spins the vehicle, pitch tilts the whole stage (clamped)
        model.spin.rotation.y += dx * 0.006
        model.root.rotation.x = THREE.MathUtils.clamp(model.root.rotation.x + dy * 0.004, BASE_PITCH - 0.35, BASE_PITCH + 0.45)
        lastInteract = performance.now()
        host.style.cursor = 'grabbing'
        return
      }
      const part = pick(e)
      if (part !== orbitalStore.get().hoveredPart) orbitalStore.set({ hoveredPart: part })
      host.style.cursor = part ? 'pointer' : 'grab'
    }
    const onUp = () => {
      dragging = false
      lastInteract = performance.now()
      host.style.cursor = 'grab'
    }
    const onClick = (e: MouseEvent) => {
      // a drag is not a click — don't toggle selection after orbiting
      if (dragMoved) {
        dragMoved = false
        return
      }
      const part = pick(e)
      orbitalStore.set({ selectedPart: part === orbitalStore.get().selectedPart ? null : part })
    }
    host.style.cursor = 'grab'
    host.addEventListener('pointerdown', onDown)
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerup', onUp)
    host.addEventListener('pointercancel', onUp)
    host.addEventListener('click', onClick)

    // ---------- render loop ----------
    const partMeshMats = new Map<SatPartId, THREE.Material[]>()
    for (const id of ALL_PART_IDS) partMeshMats.set(id, model.parts[id].materials)
    const anchor = new THREE.Vector3()
    let last = performance.now()
    let raf = 0

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      // slow ambient rotation, paused while the user is orbiting (resumes after idle)
      if (now - lastInteract > 2500) model.spin.rotation.y += dt * 0.1

      const hovered = orbitalStore.get().hoveredPart
      for (const id of ALL_PART_IDS) {
        const part = model.parts[id]
        const pose = POSES[id]
        part.group.position.copy(part.explode).multiplyScalar(pose.t)
        const opacity = 1 - 0.86 * pose.dim
        for (const m of part.materials) {
          m.opacity = m instanceof THREE.LineBasicMaterial ? 0.55 * opacity : opacity
          if (m instanceof THREE.MeshToonMaterial) m.emissive.setHex(id === hovered ? 0x33200a : 0x000000)
        }
      }

      camera.position.set(5.4, 2.0, 15.4 + SCENE_POSE.camDolly * 7.5)
      camera.lookAt(0, 0.1, 0)
      key.intensity = 1.7 * SCENE_POSE.keyLight
      renderer.domElement.style.opacity = String(SCENE_POSE.reveal)

      // project labels
      const w = host.clientWidth
      const h = host.clientHeight
      for (const [id, el] of labelEls) {
        const part = model.parts[id]
        anchor.copy(part.labelLocal)
        part.group.localToWorld(anchor)
        anchor.project(camera)
        const x = (anchor.x * 0.5 + 0.5) * w
        const y = (-anchor.y * 0.5 + 0.5) * h
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
        el.style.opacity = anchor.z < 1 ? '1' : '0'
      }

      renderer.render(scene, camera)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      unsubscribe()
      ro.disconnect()
      host.removeEventListener('pointerdown', onDown)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerup', onUp)
      host.removeEventListener('pointercancel', onUp)
      host.removeEventListener('click', onClick)
      renderer.dispose()
      renderer.domElement.remove()
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) {
          o.geometry.dispose()
        }
      })
    }
  }, [])

  return (
    <div ref={hostRef} className="pointer-events-auto relative h-full w-full">
      <div ref={labelHostRef} className="pointer-events-none absolute inset-0 overflow-hidden" />
    </div>
  )
}
