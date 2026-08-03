import type { ConfidenceBreakdown, ConfidenceLevel } from "./confidence";
import { conceptIds, type ConceptId } from "./concept.ids";
import type { DerivedEpisodeType } from "./derived-episode.ids";
import type { EvidenceAtomId } from "./evidence-atom.ids";
import type { ImplementationBoundary } from "./implementation-stages";
import type { NoCallReason } from "./no-call-reasons";
import type { RelationTemplateId } from "./relation-template.ids";
import type { TrendLabel } from "./trend-labels";

export { conceptIds, type ConceptId } from "./concept.ids";

export type ConceptLayer = "gameplay" | "meta";

export type ConceptSurface = "primary" | "secondary_tag_only" | "deferred";

export type ConceptPhase = "v1" | "v1_5" | "v2" | "defer";

export interface LightweightConceptDefinition {
  id: ConceptId;
  displayName: string;
  layer: ConceptLayer;
  description: string;
  surface: ConceptSurface;
  phase: ConceptPhase;
  requiredSignals: string[];
  supportingSignals: string[];
  weakeningSignals: string[];
  coachingFocusOptions: string[];
  forbiddenClaims: string[];
  notes?: string[];
}

export interface ConceptDefinition {
  conceptId: ConceptId;
  displayName: string;
  description: string;
  ownerGrade: boolean;
  requiresTimeline: boolean;
  includes: string[];
  excludes: string[];
  ownerRule: string;
  deferTo: ConceptId[];
  secondaryTagCandidates: ConceptId[];
  requiredEvidenceAtoms: EvidenceAtomId[];
  supportingEvidenceAtoms: EvidenceAtomId[];
  weakeningEvidenceAtoms: EvidenceAtomId[];
  derivedEpisodeTypes: DerivedEpisodeType[];
  relationTemplateIds: RelationTemplateId[];
  noCallReasons: NoCallReason[];
  forbiddenClaims: string[];
  trendLabels: TrendLabel[];
  implementationBoundary: ImplementationBoundary;
  userFacingWordingTemplates: Partial<Record<ConfidenceLevel, string>>;
  debugOnlyFields: string[];
}

export type ConceptDefinitionSpec = ConceptDefinition;

export type EvidenceAtomKind =
  | "measured_fact"
  | "derived_episode"
  | "multi_game_trend"
  | "coaching_hypothesis"
  | "no_call";

export interface EvidenceAtom {
  id: string;
  atomId?: EvidenceAtomId;
  kind: EvidenceAtomKind;
  label: string;
  source:
    | "match"
    | "timeline"
    | "history"
    | "manual"
    | "product_state"
    | "video"
    | "derived";
  value?: unknown;
  confidence?: "low" | "medium" | "high";
  metadata?: unknown;
}

export interface DerivedEpisode {
  id: string;
  episodeType: DerivedEpisodeType;
  conceptId: ConceptId;
  evidenceAtomIds: string[];
  confidence: ConfidenceBreakdown;
  noCallReason?: NoCallReason;
  debug?: unknown;
}

export interface ConceptEpisode {
  id: string;
  conceptId: ConceptId;
  primaryOwnerConceptId: ConceptId;
  secondaryConceptIds: ConceptId[];
  scope: TrendLabel | "no_call";
  evidenceAtomIds: string[];
  derivedEpisodeIds?: string[];
  relationEdgeIds?: string[];
  confidence: ConfidenceLevel;
  confidenceBreakdown?: ConfidenceBreakdown;
  suppressedBy?: ConceptId;
  contradictedBy?: string[];
  noCallReason?: NoCallReason;
  nullReason?: string;
}

export interface RelationEdge {
  id: string;
  templateId: RelationTemplateId | string;
  fromEvidenceAtomIds: string[];
  toConceptId: ConceptId;
  secondaryConceptIds: ConceptId[];
  confidenceDelta: number;
  blockedBy?: string[];
  contradictedBy?: string[];
}

export interface UserFacingConceptOutput {
  id: string;
  conceptEpisodeId: string;
  primaryOwnerConceptId: ConceptId;
  title: string;
  summary: string;
  confidence: ConfidenceLevel;
  trendLabel: TrendLabel;
  evidenceAtomIds: string[];
  secondaryTags: ConceptId[];
  caveats: string[];
  debugOnly?: unknown;
}
