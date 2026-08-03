import type { ConceptId } from "../../concepts/concept.ids";
import { createOwnerResolution } from "../../concepts/owner-resolution";
import type { ConceptCandidate, DetectorNoCall } from "./detector.types";

export function resolveDetectorCandidates(params: {
  candidates: ConceptCandidate[];
  noCalls?: DetectorNoCall[];
  preferredOwner?: ConceptId;
  conflictRuleIds?: string[];
}) {
  const ownerCandidates = params.candidates
    .filter((candidate) => candidate.status === "owner_candidate")
    .sort((a, b) => b.score - a.score);
  const primaryCandidate =
    (params.preferredOwner &&
      ownerCandidates.find(
        (candidate) => candidate.conceptId === params.preferredOwner,
      )) ||
    ownerCandidates[0];
  const secondaryTags = primaryCandidate
    ? [
        ...primaryCandidate.secondaryConceptIds,
        ...ownerCandidates
          .filter((candidate) => candidate.conceptId !== primaryCandidate.conceptId)
          .map((candidate) => candidate.conceptId),
      ]
    : [];

  return createOwnerResolution({
    primaryOwner: primaryCandidate?.conceptId ?? null,
    secondaryTags,
    suppressedConcepts: params.candidates
      .filter((candidate) => candidate.status === "suppressed" && candidate.suppressedBy)
      .map((candidate) => ({
        conceptId: candidate.conceptId,
        suppressedBy: candidate.suppressedBy as ConceptId,
        reason: candidate.noCallReason ?? "stronger_owner_concept",
        evidenceAtomIds: candidate.evidenceAtomIds,
      })),
    handoffs: params.candidates
      .filter((candidate) => candidate.status === "handoff" && candidate.handoffTo)
      .map((candidate) => ({
        fromConceptId: candidate.conceptId,
        toConceptId: candidate.handoffTo as ConceptId,
        reason: candidate.noCallReason ?? "stronger_owner_concept",
        evidenceAtomIds: candidate.evidenceAtomIds,
      })),
    contradictionReasons: params.candidates.flatMap(
      (candidate) => candidate.contradictionReasons ?? [],
    ),
    status: primaryCandidate ? "resolved" : "no_call",
    noCallReason: params.noCalls?.[0]?.reason,
    conflictRuleIds: params.conflictRuleIds,
  });
}
