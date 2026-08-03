import {
  clampConfidenceScore,
  confidenceLabelFromScore,
  type ConfidenceBreakdown,
} from "../../concepts/confidence";
import type { ConceptId } from "../../concepts/concept.types";
import type { NoCallReason } from "../../concepts/no-call-reasons";
import type {
  BuildDetectorEpisodeParams,
  ConceptCandidate,
  DetectorCandidateStatus,
  DetectorEvidenceRef,
  DetectorNoCall,
  DetectorRunResult,
} from "./detector.types";
import { resolveDetectorCandidates } from "./owner-resolution.runtime";

function slugPart(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]+/g, "-").toLowerCase();
}

export function buildConfidence(params: {
  score: number;
  evidenceQuality?: number;
  timelineQuality?: number;
  roleContextQuality?: number;
  sampleQuality?: number;
  patchContextQuality?: number;
  reasons?: string[];
}): ConfidenceBreakdown {
  const score = clampConfidenceScore(params.score);

  return {
    label: confidenceLabelFromScore(score),
    score,
    evidenceQuality: clampConfidenceScore(params.evidenceQuality ?? score),
    timelineQuality:
      params.timelineQuality === undefined
        ? undefined
        : clampConfidenceScore(params.timelineQuality),
    roleContextQuality:
      params.roleContextQuality === undefined
        ? undefined
        : clampConfidenceScore(params.roleContextQuality),
    sampleQuality:
      params.sampleQuality === undefined
        ? undefined
        : clampConfidenceScore(params.sampleQuality),
    patchContextQuality:
      params.patchContextQuality === undefined
        ? undefined
        : clampConfidenceScore(params.patchContextQuality),
    reasons: params.reasons ?? [],
  };
}

export function buildDetectorEvidenceAtom(ref: DetectorEvidenceRef) {
  return {
    id: ref.id,
    atomId: ref.atomId,
    kind: "measured_fact" as const,
    label: ref.label,
    source: ref.source,
    value: ref.value,
    confidence: ref.confidence,
  };
}

export function buildDerivedEpisode({
  id,
  conceptId,
  episodeType,
  evidenceAtomIds,
  confidence,
  noCallReason,
  debug,
}: BuildDetectorEpisodeParams) {
  return {
    id: id ?? `${conceptId}-${episodeType}-${evidenceAtomIds.map(slugPart).join("-")}`,
    conceptId,
    episodeType,
    evidenceAtomIds,
    confidence:
      confidence ??
      buildConfidence({
        score: 0.55,
        reasons: [`${episodeType} emitted by ${conceptId} detector`],
      }),
    noCallReason,
    debug,
  };
}

export function buildConceptCandidate(params: {
  id?: string;
  conceptId: ConceptId;
  status?: DetectorCandidateStatus;
  episodeIds: string[];
  evidenceAtomIds: string[];
  secondaryConceptIds?: ConceptId[];
  confidence?: ConfidenceBreakdown;
  reason: string;
  score?: number;
  suppressedBy?: ConceptId;
  handoffTo?: ConceptId;
  noCallReason?: NoCallReason;
  contradictionReasons?: string[];
  debug?: unknown;
}): ConceptCandidate {
  const score = params.score ?? params.confidence?.score ?? 0.55;

  return {
    id:
      params.id ??
      `${params.conceptId}-candidate-${params.episodeIds.map(slugPart).join("-")}`,
    conceptId: params.conceptId,
    status: params.status ?? "owner_candidate",
    episodeIds: params.episodeIds,
    evidenceAtomIds: params.evidenceAtomIds,
    secondaryConceptIds: params.secondaryConceptIds ?? [],
    confidence:
      params.confidence ??
      buildConfidence({
        score,
        reasons: [params.reason],
      }),
    reason: params.reason,
    score,
    suppressedBy: params.suppressedBy,
    handoffTo: params.handoffTo,
    noCallReason: params.noCallReason,
    contradictionReasons: params.contradictionReasons,
    debug: params.debug,
  };
}

export function buildDetectorNoCall(params: {
  id?: string;
  conceptId: ConceptId;
  reason: NoCallReason;
  evidenceAtomIds?: string[];
  context: string;
  debug?: unknown;
}): DetectorNoCall {
  return {
    id: params.id ?? `${params.conceptId}-no-call-${params.reason}`,
    conceptId: params.conceptId,
    reason: params.reason,
    evidenceAtomIds: params.evidenceAtomIds ?? [],
    context: params.context,
    debug: params.debug,
  };
}

export function buildDetectorRunResult(params: Omit<DetectorRunResult, "ownerResolution" | "confidence"> & {
  preferredOwner?: ConceptId;
  conflictRuleIds?: string[];
}): DetectorRunResult {
  const ownerResolution = resolveDetectorCandidates({
    candidates: params.candidates,
    noCalls: params.noCalls,
    preferredOwner: params.preferredOwner,
    conflictRuleIds: params.conflictRuleIds,
  });
  const ownerCandidate = params.candidates.find(
    (candidate) =>
      candidate.conceptId === ownerResolution.primaryOwner &&
      candidate.status === "owner_candidate",
  );

  return {
    ...params,
    ownerResolution,
    confidence: ownerCandidate?.confidence.label ?? "no_call",
  };
}
