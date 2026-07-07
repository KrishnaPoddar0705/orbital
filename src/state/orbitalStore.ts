import { useSyncExternalStore } from 'react'
import type { SatPartId } from '../data/types'

export type Mode = 'cinematic' | 'docked'

export interface OrbitalState {
  mode: Mode
  /** 0 = hero, 1..8 = space-stack layers */
  activeLayer: number
  bootDone: boolean
  hoveredPart: SatPartId | null
  selectedPart: SatPartId | null
  overlayCompanyId: string | null
}

let state: OrbitalState = {
  mode: 'cinematic',
  activeLayer: 0,
  bootDone: false,
  hoveredPart: null,
  selectedPart: null,
  overlayCompanyId: null,
}

const listeners = new Set<() => void>()

export const orbitalStore = {
  get: () => state,
  set(partial: Partial<OrbitalState>) {
    let changed = false
    for (const k in partial) {
      if (state[k as keyof OrbitalState] !== partial[k as keyof OrbitalState]) {
        changed = true
        break
      }
    }
    if (!changed) return
    state = { ...state, ...partial }
    listeners.forEach((l) => l())
  },
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
}

export function useOrbital(): OrbitalState {
  return useSyncExternalStore(orbitalStore.subscribe, orbitalStore.get)
}
