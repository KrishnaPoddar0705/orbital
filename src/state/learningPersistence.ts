import type { LearningEvent, Path, ProveAttempt, RetrievalAttempt } from '../data/learningTypes'
import type { LayerProgress } from '../data/learningTypes'

const STORAGE_KEY = 'orbital-learning-v1'
const EVENTS_KEY = 'orbital-learning-events'

export interface PersistedLearning {
  missionStarted: boolean
  pathOfferShown: boolean
  path: Path
  learningMode: 'explore' | 'learn'
  layerProgress: Record<number, LayerProgress>
  finalMissionCards: number[]
  capstoneComplete: boolean
  retrievalAttempts: RetrievalAttempt[]
  proveAttempts: ProveAttempt[]
}

const defaultLayerProgress = (): Record<number, LayerProgress> => ({
  1: 'active',
  2: 'locked',
  3: 'locked',
  4: 'locked',
  5: 'locked',
  6: 'locked',
  7: 'locked',
  8: 'locked',
})

export function defaultPersistedLearning(): PersistedLearning {
  return {
    missionStarted: false,
    pathOfferShown: false,
    path: 'student',
    learningMode: 'learn',
    layerProgress: defaultLayerProgress(),
    finalMissionCards: [],
    capstoneComplete: false,
    retrievalAttempts: [],
    proveAttempts: [],
  }
}

export function loadLearning(): PersistedLearning {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultPersistedLearning()
    const parsed = JSON.parse(raw) as Partial<PersistedLearning>
    return {
      ...defaultPersistedLearning(),
      ...parsed,
      layerProgress: { ...defaultLayerProgress(), ...parsed.layerProgress },
    }
  } catch {
    return defaultPersistedLearning()
  }
}

export function saveLearning(data: PersistedLearning) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    /* quota exceeded — silent */
  }
}

export function pushLearningEvent(event: LearningEvent) {
  try {
    const raw = localStorage.getItem(EVENTS_KEY)
    const events: LearningEvent[] = raw ? JSON.parse(raw) : []
    events.push(event)
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events.slice(-500)))
  } catch {
    /* silent */
  }
}
