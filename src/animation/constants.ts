export const EASE = 'outExpo'
export const EASE_INOUT = 'inOutExpo'

/** master timeline geometry: hero segment, then one segment per layer */
export const HERO_SEGMENT = 800
export const LAYER_SEGMENT = 1000
export const LAYER_COUNT = 8
export const TL_DURATION = HERO_SEGMENT + LAYER_COUNT * LAYER_SEGMENT

export const layerLabel = (i: number) => `layer-${i}`
export const layerTime = (i: number) => (i <= 0 ? 0 : HERO_SEGMENT + (i - 1) * LAYER_SEGMENT)

/** a layer's tweens span [layerTime, layerTime + POSE_OFFSET]; clicks land on the settled pose */
export const POSE_OFFSET = LAYER_SEGMENT * 0.72
export const poseTime = (i: number) => (i <= 0 ? 0 : layerTime(i) + POSE_OFFSET)

/**
 * The deconstruction path — a single monotonic "openness" curve per layer
 * (index 0 = hero/assembled). Each section takes the vehicle a little further
 * apart and never returns; by companies (L8) it is fully exploded. Every part
 * follows this one curve, so pieces only ever drift outward — the assembly
 * never snaps back to whole between sections.
 */
export const EXPLODE_ENVELOPE = [0, 0.14, 0.28, 0.42, 0.56, 0.68, 0.8, 0.9, 1.0] as const
/** camera eases back as the vehicle spreads, so the widening exploded view stays framed */
export const CAM_DOLLY_PEAK = 0.22

/** opacity for parts not featured in the active layer */
export const DIM_OPACITY = 0.16

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
