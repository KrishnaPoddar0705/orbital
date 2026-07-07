import { animate, onScroll, utils, type ScrollObserver, type Timeline } from 'animejs'
import { EASE_INOUT, poseTime, prefersReducedMotion } from './constants'

/**
 * Cinematic mode: scroll owns the timeline. The observer maps the
 * .narrative-track's scroll progress onto timeline time with damped
 * smoothing (the heavy, premium scrub feel).
 */
export function createScrollDriver(tl: Timeline): ScrollObserver {
  const observer = onScroll({
    target: '.narrative-track',
    enter: 'top top',
    leave: 'bottom bottom',
    sync: prefersReducedMotion() ? true : 0.35,
  })
  observer.link(tl)
  return observer
}

/** page scrollY that corresponds to a layer's timeline label */
export function scrollOffsetForLayer(tl: Timeline, layerIndex: number): number {
  const track = document.querySelector<HTMLElement>('.narrative-track')
  if (!track) return 0
  const scrollable = track.offsetHeight - window.innerHeight
  return (poseTime(layerIndex) / tl.duration) * scrollable
}

/**
 * Rail click in cinematic mode: never seek the timeline — animate the page's
 * scroll position instead, so the ScrollObserver stays the only timeline
 * driver and click/scroll can never fight.
 */
export function scrollToLayer(tl: Timeline, layerIndex: number) {
  const scroller = document.scrollingElement as HTMLElement | null
  if (!scroller) return
  utils.remove(scroller) // cancel an in-flight scroll tween
  animate(scroller, {
    scrollTop: scrollOffsetForLayer(tl, layerIndex),
    duration: prefersReducedMotion() ? 0 : 1100,
    ease: EASE_INOUT,
  })
}
