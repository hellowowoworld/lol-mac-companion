import type { ConceptId } from "./concept.types";
import { objectiveSetupSpec } from "./objective-setup/objective-setup.definition";

export const conceptSpecRegistry = {
  objective_setup: objectiveSetupSpec,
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
