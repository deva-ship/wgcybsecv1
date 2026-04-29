import { log4shellPack } from './log4shell'
import { identityPack } from './identity'
import type { ScenarioPack, ScenarioId } from './types'

// Switch which scenario is the active default for the demo.
// Proper selector UI is a follow-up; for now this is a single constant flip.
export const ACTIVE_SCENARIO: ScenarioId = 'identity'

const PACKS: Record<ScenarioId, ScenarioPack> = {
  log4shell: log4shellPack,
  identity: identityPack,
}

export function activeScenario(): ScenarioPack {
  return PACKS[ACTIVE_SCENARIO]
}

export type { ScenarioPack, ScenarioId } from './types'
