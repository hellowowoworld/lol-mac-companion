import type { ConceptId } from "./concept.types";
import { deathTimingSpec } from "./death-timing/death-timing.definition";
import { draftMatchupSpec } from "./draft-matchup/draft-matchup.definition";
import { earlyEconomySpec } from "./early-economy/early-economy.definition";
import { fightSelectionSpec } from "./fight-selection/fight-selection.definition";
import { junglePressureSpec } from "./jungle-pressure/jungle-pressure.definition";
import { laneStabilitySpec } from "./lane-stability/lane-stability.definition";
import { objectiveSetupSpec } from "./objective-setup/objective-setup.definition";
import { resetTempoSpec } from "./reset-tempo/reset-tempo.definition";
import { shutdownHandlingSpec } from "./shutdown-handling/shutdown-handling.definition";
import { sideRotationSpec } from "./side-rotation/side-rotation.definition";
import { visionFogSpec } from "./vision-fog/vision-fog.definition";
import { waveStateSpec } from "./wave-state/wave-state.definition";

export const conceptSpecRegistry = {
  death_timing: deathTimingSpec,
  draft_matchup: draftMatchupSpec,
  early_economy: earlyEconomySpec,
  fight_selection: fightSelectionSpec,
  jungle_pressure: junglePressureSpec,
  lane_stability: laneStabilitySpec,
  objective_setup: objectiveSetupSpec,
  reset_tempo: resetTempoSpec,
  shutdown_handling: shutdownHandlingSpec,
  side_rotation: sideRotationSpec,
  vision_fog: visionFogSpec,
  wave_state: waveStateSpec,
} as const;

export type ConceptSpecId = keyof typeof conceptSpecRegistry;
export type ConceptSpec = (typeof conceptSpecRegistry)[ConceptSpecId];

export function hasConceptSpec(
  conceptId: ConceptId,
): conceptId is ConceptSpecId {
  return conceptId in conceptSpecRegistry;
}

export function getConceptSpec(conceptId: ConceptId): ConceptSpec | null {
  if (!hasConceptSpec(conceptId)) {
    return null;
  }

  return conceptSpecRegistry[conceptId];
}
