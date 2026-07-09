export type Path = 'student' | 'investor'
export type LearningMode = 'explore' | 'learn'
export type LayerProgress = 'locked' | 'active' | 'cleared'

export type LayerLoopPhase =
  | 'predict'
  | 'confidence'
  | 'reveal'
  | 'prove'
  | 'modelAnswer'

export interface LayerLoopPredict {
  prompt: string
  options: string[]
  correct: string
}

export interface LayerLoopDelta {
  wrong: string
  right: string
}

export interface FinalMissionCardData {
  label: string
  bottleneck: string
}

export interface LayerLoop {
  investigationTitle: string
  predict: LayerLoopPredict
  delta: LayerLoopDelta
  truth: string
  provePrompt: string
  modelAnswer: string
  finalMissionCard: FinalMissionCardData
}

export type LayerLoops = Record<string, LayerLoop>

export interface RetrievalAttempt {
  layerIndex: number
  userAnswer: string
  correct: boolean
  confidence: 1 | 2 | 3 | 4 | 5
  timestamp: number
}

export interface ProveAttempt {
  layerIndex: number
  userText: string
  timestamp: number
}

export interface LayerSession {
  layerIndex: number
  phase: LayerLoopPhase
  userAnswer: string
  correct: boolean
  confidence?: 1 | 2 | 3 | 4 | 5
  proveText?: string
}

export type LearningEvent =
  | { type: 'mission_start' }
  | { type: 'predict_attempt'; layerIndex: number; correct: boolean; confidence: 1 | 2 | 3 | 4 | 5 }
  | { type: 'prove_commit'; layerIndex: number; textLength: number }
  | { type: 'layer_cleared'; layerIndex: number; finalMissionProgress: number }
  | { type: 'path_switch'; from: Path; to: Path }
  | { type: 'final_mission_complete'; path: Path }
