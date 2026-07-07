import type { SatPartId } from '../data/types'
import { ALL_PART_IDS } from '../satellite/partIds'

/**
 * Plain objects the anime.js master timeline tweens; the render loop reads
 * them every frame. t: 0 = assembled, 1 = exploded along the part's vector.
 * dim: 0 = featured, 1 = faded back.
 */
export interface PartPose {
  t: number
  dim: number
}

export const POSES: Record<SatPartId, PartPose> = Object.fromEntries(
  ALL_PART_IDS.map((id) => [id, { t: 1, dim: 0 }]),
) as Record<SatPartId, PartPose>

/** camera/scene-level values the boot + timeline can drive */
export const SCENE_POSE = {
  camDolly: 1, // 1 = pulled back (boot start), 0 = settled
  keyLight: 0, // 0..1 rim light intensity factor
  reveal: 0, // canvas opacity
}
