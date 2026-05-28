import type { ConceptId } from "./concept.types";
import { deathTimingSpec } from "./death-timing/death-timing.definition";
import { earlyEconomySpec } from "./early-economy/early-economy.definition";
import { objectiveSetupSpec } from "./objective-setup/objective-setup.definition";
import { resetTempoSpec } from "./reset-tempo/reset-tempo.definition";
import { shutdownHandlingSpec } from "./shutdown-handling/shutdown-handling.definition";
import { waveStateSpec } from "./wave-state/wave-state.definition";

export const conceptSpecRegistry = {
  death_timing: deathTimingSpec,
  early_economy: earlyEconomySpec,
  objective_setup: objectiveSetupSpec,
  reset_tempo: resetTempoSpec,
  shutdown_handling: shutdownHandlingSpec,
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
