import type {
  ConceptEpisode,
  ConceptId,
  EvidenceAtom,
  RelationEdge,
} from "../concept.types";
import type { ImportedMatchSummary } from "../../coaching/match-analysis.types";
import type { TimelineAnalysisSummary } from "../../coaching/timeline-analysis.types";
import type { ImportedMatchSignalBundle } from "../../matches/match-import.service";

export type ConceptDetectionConfidence =
  | "low"
  | "medium"
  | "high"
  | "no_call";

export type ConceptDetectionScope =
  | "single_match"
  | "recent_trend"
  | "stubborn_issue"
  | "improvement_check"
  | "connected_issue"
  | "no_call";

export type ConceptOwnerStatus =
  | "owner"
  | "secondary"
  | "suppressed"
  | "no_call";

export interface ConceptDetectionContext {
  match?: ImportedMatchSummary;
  timeline?: TimelineAnalysisSummary;
  recentBundles?: ImportedMatchSignalBundle[];
  manualContext?: unknown;
  debugEnabled?: boolean;
}

export interface DerivedConceptEpisode {
  id: string;
  conceptId: ConceptId;
  episodeType: string;
  ownerStatus: ConceptOwnerStatus;
  secondaryConceptIds: ConceptId[];
  evidenceAtomIds: string[];
  relationEdgeIds: string[];
  confidence: ConceptDetectionConfidence;
  scope: ConceptDetectionScope;
  suppressedBy?: ConceptId;
  handoffTo?: ConceptId;
  noCallReason?: string;
  debug?: unknown;
}

export interface ConceptNoCall {
  conceptId: ConceptId;
  reason: string;
  evidenceAtomIds: string[];
  confidence: "no_call";
  debug?: unknown;
}

export interface ConceptDebugPayload {
  id: string;
  conceptId: ConceptId;
  detectorVersion?: string;
  normalizerVersion?: string;
  requiredAtomsPresent?: string[];
  missingAtoms?: string[];
  anomalyFlags?: string[];
  suppressedConceptIds?: ConceptId[];
  confidenceBreakdown?: unknown;
  nullReason?: string;
  raw?: unknown;
}

export interface ConceptDetectionResult {
  conceptId: ConceptId;
  evidenceAtoms: EvidenceAtom[];
  relationEdges: RelationEdge[];
  episodes: DerivedConceptEpisode[];
  noCalls: ConceptNoCall[];
  debugPayloads: ConceptDebugPayload[];
  confidence: ConceptDetectionConfidence;
}

export type BaseConceptEpisode = ConceptEpisode;
