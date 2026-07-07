import { createTimeline, stagger, utils } from 'animejs'
import { POSES, SCENE_POSE } from '../three/poses'
import { prefersReducedMotion } from './constants'

/**
 * One-shot cinematic boot. The satellite starts exploded and unlit; the
 * peach key light comes up, the vehicle assembles part by part while the
 * camera dollies in, then the interface chrome arrives. Reduced motion
 * jumps straight to the settled state.
 */
export function runBootSequence(onComplete: () => void) {
  const chars = '.hero-char'
  const poseList = Object.values(POSES)

  if (prefersReducedMotion()) {
    poseList.forEach((p) => {
      p.t = 0
      p.dim = 0
    })
    SCENE_POSE.camDolly = 0
    SCENE_POSE.keyLight = 1
    SCENE_POSE.reveal = 1
    utils.set(chars, { opacity: 1 })
    utils.set('.rail-item', { opacity: 1, translateX: 0 })
    utils.set('.scroll-hint', { opacity: 1 })
    onComplete()
    return null
  }

  // pre-state (POSES are born exploded; SCENE_POSE born dark + pulled back)
  utils.set(chars, { opacity: 0 })
  utils.set('.rail-item', { opacity: 0, translateX: -16 })
  utils.set('.scroll-hint', { opacity: 0 })

  const tl = createTimeline({ autoplay: false, defaults: { ease: 'outExpo' }, onComplete })

  // 1. chrome rules sweep in
  tl.add('.chrome-rule', { scaleX: [0, 1], duration: 900, delay: stagger(80) }, 100)

  // 2. scene reveals, key light comes up
  tl.add(SCENE_POSE, { reveal: 1, duration: 900, ease: 'outQuad' }, 200)
  tl.add(SCENE_POSE, { keyLight: 1, duration: 1600, ease: 'inOutQuad' }, 300)

  // 3. wordmark types in
  tl.add(chars, { opacity: [0, 1], duration: 30, delay: stagger(38) }, 500)
  tl.add('.hero-sub', { opacity: [0, 1], duration: 700 }, 1100)

  // 4. the vehicle assembles while the camera dollies in
  tl.add(poseList, { t: 0, duration: 1500, delay: stagger(85), ease: 'inOutQuart' }, 800)
  tl.add(SCENE_POSE, { camDolly: 0, duration: 2400, ease: 'inOutQuad' }, 800)

  // 5. rail cascades in, scroll hint blinks up
  tl.add('.rail-item', { opacity: [0, 1], translateX: [-16, 0], duration: 700, delay: stagger(70) }, 2900)
  tl.add('.scroll-hint', { opacity: [0, 1], duration: 600 }, 3600)

  document.fonts.ready.then(() => tl.play())
  return tl
}
