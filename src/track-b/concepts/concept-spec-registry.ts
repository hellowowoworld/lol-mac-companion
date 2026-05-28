import type { ConceptId } from "./concept.types";
import { deathTimingSpec } from "./death-timing/death-timing.definition";
import { objectiveSetupSpec } from "./objective-setup/objective-setup.definition";
import { shutdownHandlingSpec } from "./shutdown-handling/shutdown-handling.definition";

export const conceptSpecRegistry = {
  death_timing: deathTimingSpec,
  objective_setup: objectiveSetupSpec,
  shutdown_handling: shutdownHandlingSpec,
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
