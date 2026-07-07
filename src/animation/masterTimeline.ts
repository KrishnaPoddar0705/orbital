import { createTimeline, type Timeline } from 'animejs'
import { LAYERS } from '../data'
import type { SatPartId } from '../data/types'
import { ALL_PART_IDS } from '../satellite/partIds'
import { POSES, SCENE_POSE } from '../three/poses'
import { orbitalStore } from '../state/orbitalStore'
import {
  CAM_DOLLY_PEAK,
  EXPLODE_ENVELOPE,
  HERO_SEGMENT,
  LAYER_SEGMENT,
  layerLabel,
  layerTime,
} from './constants'

/**
 * One paused timeline holds the entire deconstruction. Every layer segment
 * moves all 12 part POSES along a single, monotonic "openness" envelope
 * (see EXPLODE_ENVELOPE): each section takes the vehicle further apart, ending
 * fully exploded at companies. Featured parts stay bright (dim→0); the rest
 * fade back (dim→1). Because every part tracks the same one-way curve, pieces
 * only ever drift outward — the assembly never snaps home between sections.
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

  LAYERS.forEach((layer, idx) => {
    const i = idx + 1
    const t = layerTime(i)
    tl.label(layerLabel(i), t)
    const featured = new Set<SatPartId>(layer.satPartIds)

    ALL_PART_IDS.forEach((partId) => {
      const isFeatured = featured.has(partId)
      tl.add(
        POSES[partId],
        {
          t: EXPLODE_ENVELOPE[i],
          dim: isFeatured ? 0 : 1,
          duration: LAYER_SEGMENT * 0.72,
        },
        t,
      )
    })

    // subtle dolly-out that grows as the vehicle spreads apart
    tl.add(SCENE_POSE, { camDolly: CAM_DOLLY_PEAK * EXPLODE_ENVELOPE[i], duration: LAYER_SEGMENT * 0.72 }, t)
  })

  return tl
}
