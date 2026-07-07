import { animate, utils, type Timeline } from 'animejs'
import { EASE, poseTime, prefersReducedMotion } from './constants'

/**
 * Docked mode: scroll is locked and the ScrollObserver is reverted, so a
 * proxy tween is the sole timeline driver. seek(t, true) mutes timeline
 * callbacks — the click handler sets activeLayer itself, once.
 */
export function createClickDriver(tl: Timeline) {
  const proxy = { t: tl.currentTime }

  return {
    goTo(layerIndex: number) {
      utils.remove(proxy) // cancel in-flight seek: no tug-of-war between clicks
      proxy.t = tl.currentTime
      animate(proxy, {
        t: poseTime(layerIndex),
        duration: prefersReducedMotion() ? 0 : 950,
        ease: EASE,
        onUpdate: () => tl.seek(proxy.t, true),
      })
    },
    destroy() {
      utils.remove(proxy)
    },
  }
}
