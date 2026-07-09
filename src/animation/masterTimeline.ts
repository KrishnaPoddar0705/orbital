import { createTimeline, type Timeline } from 'animejs'
import { LAYERS } from '../data'
import type { SatPartId } from '../data/types'
import { ALL_PART_IDS } from '../satellite/partIds'
import { POSES, SCENE_POSE } from '../three/poses'
import { orbitalStore } from '../state/orbitalStore'
import {
  CAM_DOLLY_PEAK,
  HERO_SEGMENT,
  LAYER_SEGMENT,
  TL_DURATION,
  layerLabel,
  layerTime,
} from './constants'

/**
 * One paused timeline holds the entire deconstruction. The geometry is driven
 * by a SINGLE continuous, linear tween per part: every piece drifts from home
 * (t=0) to fully exploded (t=1) across the whole scroll. There are no per-layer
 * position tweens, so there is no per-section ease-in/out, hold, or restart —
 * each section picks up exactly where the last one ended, giving one smooth,
 * uninterrupted deconstruction. Layers only add rail labels (for click seeking)
 * and a soft opacity crossfade that focuses the parts relevant to that section.
 *
 * Targets are plain pose objects; the three.js render loop applies them.
 * Scroll (cinematic) and proxy-seek (docked) both drive THIS object —
 * the poses can never diverge between input methods.
 */
export function buildMasterTimeline(): Timeline {
  const tl = createTimeline({
    autoplay: false,
    // composition none: segments are strictly sequential, and replace-mode
    // lets outside tweens (boot) silently cancel these on shared targets
    defaults: { ease: 'inOutQuad', composition: 'none' },
    onUpdate: (self) => {
      // a layer becomes "active" a quarter of the way into its segment
      const t = self.currentTime
      let active = 0
      for (let i = 1; i <= LAYERS.length; i++) {
        if (t >= layerTime(i) + LAYER_SEGMENT * 0.25) active = i
      }
      orbitalStore.set({ activeLayer: active })
    },
  })

  tl.label(layerLabel(0), 0)

  // hero segment: hero copy fades/lifts away as deconstruction begins
  tl.add('.hero-copy', { opacity: [1, 0], translateY: [0, -40], duration: HERO_SEGMENT }, 0)

  // ---- the single continuous deconstruction ----
  // one linear tween per part across the whole post-hero scroll: the geometry
  // never stops or resets between sections, so the motion is one smooth arc.
  const deconStart = HERO_SEGMENT
  const deconDuration = TL_DURATION - HERO_SEGMENT
  ALL_PART_IDS.forEach((partId) => {
    tl.add(POSES[partId], { t: [0, 1], duration: deconDuration, ease: 'linear' }, deconStart)
  })
  // camera eases back in lockstep with the spread, over the same span
  tl.add(SCENE_POSE, { camDolly: [0, CAM_DOLLY_PEAK], duration: deconDuration, ease: 'linear' }, deconStart)

  // ---- per-layer focus (position-free) ----
  // labels drive rail clicks + activeLayer; dim is a pure opacity crossfade that
  // spotlights the section's parts without ever moving anything.
  LAYERS.forEach((layer, idx) => {
    const i = idx + 1
    const t = layerTime(i)
    tl.label(layerLabel(i), t)
    const featured = new Set<SatPartId>(layer.satPartIds)
    ALL_PART_IDS.forEach((partId) => {
      tl.add(POSES[partId], { dim: featured.has(partId) ? 0 : 1, duration: LAYER_SEGMENT * 0.5 }, t)
    })
  })

  return tl
}
