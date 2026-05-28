import type { ConceptId } from "./concept.types";

export type DeepSpecConfidenceLabel = "low" | "medium" | "high";

export type DeepSpecBoundary = {
  v1: string[];
  v1_5: string[];
  v2: string[];
  deferAvoid: string[];
};

export type DeepSpecWordingTemplates = Partial<
  Record<DeepSpecConfidenceLabel, string | Record<string, string>>
>;

export interface BaseDeepConceptSpec {
  conceptId: ConceptId;
  displayName: string;
  definition: string;
  includes: string[];
  excludes: string[];
  ownerRule: string;
  surfaceGate: unknown;
  secondaryTagCandidates: Array<ConceptId | "no_call">;
  strongerOwnerConcepts: Array<ConceptId | "no_call">;
  suppressionRules: string[];
  ownerHandoffRules: string[];
  requiredEvidenceAtoms: string[];
  supportingEvidenceAtoms: string[];
  weakeningEvidenceAtoms: string[];
  v1PositiveEpisodes: string[];
  v1GuardedPositiveEpisodes: string[];
  v1WeakeningEpisodes: string[];
  laterEpisodes: string[];
  relationTemplateIds: string[];
  noCallReasons: string[];
  userFacingWordingTemplates: DeepSpecWordingTemplates;
  debugOnlyFields: string[];
  forbiddenClaims: string[];
  implementationBoundary: DeepSpecBoundary;
}

export type DeepConceptSpec<TExtra extends object = object> =
  BaseDeepConceptSpec & TExtra;
