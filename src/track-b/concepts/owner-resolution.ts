import type { ConceptId } from "./concept.ids";
import type { NoCallReason } from "./no-call-reasons";

export const DEFAULT_MAX_SECONDARY_TAGS = 2;

export type OwnerResolutionStatus =
  | "resolved"
  | "suppressed"
  | "handoff"
  | "no_call";

export type EvidenceOwnershipGrade =
  | "owner_grade"
  | "support_only"
  | "weakening_only"
  | "no_call";

export interface ConceptOwnerCandidate {
  conceptId: ConceptId;
  score: number;
  reason: string;
  evidenceAtomIds: string[];
  evidenceGrade?: EvidenceOwnershipGrade;
}

export interface SuppressedConcept {
  conceptId: ConceptId;
  suppressedBy: ConceptId;
  reason: NoCallReason | string;
  evidenceAtomIds: string[];
}

export interface StrongerOwnerHandoff {
  fromConceptId: ConceptId;
  toConceptId: ConceptId;
  reason: NoCallReason | string;
  evidenceAtomIds: string[];
  conflictRuleId?: string;
}

export interface OwnerResolution {
  primaryOwner: ConceptId | null;
  secondaryTags: ConceptId[];
  suppressedConcepts: SuppressedConcept[];
  contradictionReasons: string[];
  handoffs: StrongerOwnerHandoff[];
  maxSecondaryTags: number;
  status: OwnerResolutionStatus;
  noCallReason?: NoCallReason | string;
  conflictRuleIds: string[];
}

export function limitSecondaryTags(
  conceptIds: ConceptId[],
  maxSecondaryTags = DEFAULT_MAX_SECONDARY_TAGS,
): ConceptId[] {
  return conceptIds.slice(0, Math.max(0, maxSecondaryTags));
}

export function createOwnerResolution(params: {
  primaryOwner: ConceptId | null;
  secondaryTags?: ConceptId[];
  suppressedConcepts?: SuppressedConcept[];
  contradictionReasons?: string[];
  handoffs?: StrongerOwnerHandoff[];
  maxSecondaryTags?: number;
  status?: OwnerResolutionStatus;
  noCallReason?: NoCallReason | string;
  conflictRuleIds?: string[];
}): OwnerResolution {
  const maxSecondaryTags =
    params.maxSecondaryTags ?? DEFAULT_MAX_SECONDARY_TAGS;

  return {
    primaryOwner: params.primaryOwner,
    secondaryTags: limitSecondaryTags(
      params.secondaryTags ?? [],
      maxSecondaryTags,
    ),
    suppressedConcepts: params.suppressedConcepts ?? [],
    contradictionReasons: params.contradictionReasons ?? [],
    handoffs: params.handoffs ?? [],
    maxSecondaryTags,
    status: params.status ?? (params.primaryOwner ? "resolved" : "no_call"),
    noCallReason: params.noCallReason,
    conflictRuleIds: params.conflictRuleIds ?? [],
  };
}
