import type { ConfidenceBreakdown, ConfidenceLevel } from "../../concepts/confidence";
import type {
  ConceptId,
  DerivedEpisode,
  EvidenceAtom,
  RelationEdge,
} from "../../concepts/concept.types";
import type { DerivedEpisodeType } from "../../concepts/derived-episode.ids";
import type { EvidenceAtomId } from "../../concepts/evidence-atom.ids";
import type { NoCallReason } from "../../concepts/no-call-reasons";
import type { OwnerResolution } from "../../concepts/owner-resolution";
import type {
  PlayerRelativeStateClass,
  StateWindowKind,
  TeamRelativeStateClass,
} from "../../concepts/state-model";
import type {
  ImportedMatchSummary,
  LaneRole,
  TeamSide,
} from "../../coaching/match-analysis.types";
import type {
  MajorObjectiveType,
  MapRegion,
  TimelineAnalysisSummary,
} from "../../coaching/timeline-analysis.types";
import type { ImportedMatchSignalBundle } from "../../matches/match-import.service";

export type DetectorSource = "match" | "timeline" | "history" | "manual" | "derived";

export type DetectorCandidateStatus =
  | "owner_candidate"
  | "support_only"
  | "suppressed"
  | "handoff"
  | "no_call";

export type DetectorTradeValue =
  | "meaningful"
  | "minor"
  | "none"
  | "unknown";

export type DetectorContestability =
  | "clean_contestable"
  | "uncontestable"
  | "ambiguous"
  | "unknown";

export type DetectorPresenceStatus =
  | "present"
  | "absent"
  | "late"
  | "unknown";

export type DetectorObjectiveResultForPlayerTeam =
  | "won"
  | "lost"
  | "given"
  | "unknown";

export type DetectorCheckpointMinute = 10 | 15 | 20;

export type DetectorBaselineScope =
  | "personal"
  | "role_specific"
  | "champion_specific"
  | "comparable"
  | "fallback";

export type DetectorTradeReturnKind =
  | "major_objective"
  | "tower"
  | "inhibitor"
  | "base_structure"
  | "plate"
  | "farm"
  | "unknown";

export type DetectorPairingConfidence =
  | "high"
  | "medium"
  | "low"
  | "ambiguous"
  | "unknown";

export type DetectorFogExposureKind =
  | "river"
  | "objective_approach"
  | "enemy_jungle_entry"
  | "unknown";

export type DetectorShutdownPerspective =
  | "player_paid_shutdown"
  | "player_collected_shutdown"
  | "team_collected_shutdown";

export type DetectorMapConsequence =
  | "objective_loss"
  | "tower_loss"
  | "inhibitor_loss"
  | "baron_loss"
  | "elder_loss"
  | "positive_objective_gain"
  | "positive_tower_gain"
  | "positive_inhibitor_gain"
  | "neutral_or_no_clear_consequence"
  | "unknown";

export type DetectorItemEventQuality =
  | "clean"
  | "missing"
  | "anomalous"
  | "untrusted";

export type DetectorResetWindowKind =
  | "late_reset_missed_window"
  | "purchase_after_lost_objective"
  | "near_even_cs_but_gold_lag"
  | "reset_before_objective_good"
  | "large_held_gold_before_fight";

export type DetectorPositionQuality =
  | "high"
  | "medium"
  | "low"
  | "unknown";

export type DetectorFightKind =
  | "objective"
  | "structure_defense"
  | "structure_siege"
  | "skirmish"
  | "unknown";

export type DetectorJoinability =
  | "joinable"
  | "not_joinable"
  | "unknown"
  | "replay_required";

export interface DetectorEvidenceRef {
  id: string;
  atomId?: EvidenceAtomId;
  label: string;
  source: DetectorSource;
  value?: unknown;
  confidence?: Exclude<ConfidenceLevel, "no_call">;
}

export interface DetectorObjectiveOutcome {
  id?: string;
  timestampSeconds: number;
  objectiveType: MajorObjectiveType;
  teamSide?: TeamSide;
  resultForPlayerTeam?: DetectorObjectiveResultForPlayerTeam;
  tradeValue?: DetectorTradeValue;
  contestability?: DetectorContestability;
  playerPresence?: DetectorPresenceStatus;
  evidenceAtomIds?: string[];
  notes?: string[];
}

export interface DetectorEconomyCheckpoint {
  minute: DetectorCheckpointMinute;
  timestampSeconds?: number;
  role?: LaneRole;
  cs?: number;
  totalGold?: number;
  xp?: number;
  level?: number;
  baselineCs?: number;
  baselineGold?: number;
  baselineXp?: number;
  baselineLevel?: number;
  baselineScope?: DetectorBaselineScope;
  roleAwareBaseline?: boolean;
  tradeoff?: DetectorTradeValue;
  evidenceAtomIds?: string[];
  notes?: string[];
}

export interface DetectorTradeWindow {
  id?: string;
  lostObjective: DetectorObjectiveOutcome;
  returnTimestampSeconds?: number;
  returnKind: DetectorTradeReturnKind;
  returnValue: DetectorTradeValue;
  playerBehind?: boolean;
  evidenceAtomIds?: string[];
  notes?: string[];
}

export interface DetectorLaneCheckpoint {
  minute: DetectorCheckpointMinute;
  pairingConfidence: DetectorPairingConfidence;
  role?: LaneRole;
  botDuoAmbiguous?: boolean;
  csDeltaVsOpponent?: number;
  goldDeltaVsOpponent?: number;
  xpDeltaVsOpponent?: number;
  firstDeathLedCollapse?: boolean;
  weaksideTradeoff?: DetectorTradeValue;
  evidenceAtomIds?: string[];
  notes?: string[];
}

export interface DetectorVisionFogContext {
  deathTimestampSeconds?: number;
  exposureKind: DetectorFogExposureKind;
  repeatedRegionCount?: number;
  objectiveLinked?: boolean;
  explicitJungleInvolvement?: boolean;
  denseTeamfight?: boolean;
  wardDataAnomalous?: boolean;
  visionScoreOnly?: boolean;
  evidenceAtomIds?: string[];
  notes?: string[];
}

export interface DetectorShutdownEvent {
  id: string;
  timestampSeconds: number;
  perspective: DetectorShutdownPerspective;
  explicitShutdownLink: boolean;
  shutdownBountyGold?: number;
  mapConsequence?: DetectorMapConsequence;
  repeatedExplicitHistoryCount?: number;
  favourableTrade?: boolean;
  denseTeamfight?: boolean;
  objectiveSetupStronger?: boolean;
  aggregateOnly?: boolean;
  legacyOnly?: boolean;
  evidenceAtomIds?: string[];
  notes?: string[];
}

export interface DetectorItemTimingWindow {
  id: string;
  windowKind: DetectorResetWindowKind;
  itemEventQuality: DetectorItemEventQuality;
  purchaseTimestampSeconds?: number;
  windowTimestampSeconds?: number;
  csNearEven?: boolean;
  goldOrItemLag?: boolean;
  heldGoldTrusted?: boolean;
  lowGenerationPrimary?: boolean;
  objectiveSetupStronger?: boolean;
  evidenceAtomIds?: string[];
  notes?: string[];
}

export interface DetectorJunglePressureEvent {
  id: string;
  timestampSeconds: number;
  explicitJungleLink: boolean;
  laneOrEarlyMapRelevant: boolean;
  materialConsequence: boolean;
  repeatedExplicitCount?: number;
  proximityOnly?: boolean;
  supportRoamAmbiguity?: boolean;
  broadSkirmishAmbiguity?: boolean;
  alliedCoverExplicit?: boolean;
  deathTimingStronger?: boolean;
  visionFogStronger?: boolean;
  objectiveSetupStronger?: boolean;
  evidenceAtomIds?: string[];
  notes?: string[];
}

export interface DetectorSideRotationWindow {
  id: string;
  timestampSeconds?: number;
  sideAssignmentConfidence: DetectorPairingConfidence;
  positionQuality: DetectorPositionQuality;
  meaningfulMapEvent: boolean;
  playerPresence: DetectorPresenceStatus;
  tradeValue: DetectorTradeValue;
  tradeReturnKind?: DetectorTradeReturnKind;
  objectiveImpossible?: boolean;
  objectiveSetupStronger?: boolean;
  fightSelectionStronger?: boolean;
  deathTimingStronger?: boolean;
  playBehindPlausible?: boolean;
  isolatedSideDeathOnly?: boolean;
  evidenceAtomIds?: string[];
  notes?: string[];
}

export interface DetectorFightSelectionWindow {
  id: string;
  timestampSeconds?: number;
  fightKind: DetectorFightKind;
  joinability: DetectorJoinability;
  playerPresence: DetectorPresenceStatus;
  lowKpOnly?: boolean;
  legitimateSideTrade?: boolean;
  sideAssignmentStronger?: boolean;
  objectiveSetupStronger?: boolean;
  deathTimingStronger?: boolean;
  executionHeavy?: boolean;
  evidenceAtomIds?: string[];
  notes?: string[];
}

export interface DetectorLeadConversionWindow {
  id: string;
  kind: StateWindowKind;
  aheadStateConfirmed: boolean;
  playerState?: PlayerRelativeStateClass;
  teamState?: TeamRelativeStateClass;
  costEpisodeCount: number;
  repeatedComparableHistoryCount?: number;
  playerLinkedNegativeEvents?: number;
  deathAfterLeadWindow?: boolean;
  objectiveLossWhileAhead?: boolean;
  shutdownSwing?: boolean;
  isolatedSwingOnly?: boolean;
  shutdownCentral?: boolean;
  objectiveSetupDominant?: boolean;
  deathTimingDominant?: boolean;
  positiveTrade?: boolean;
  playBehindShift?: boolean;
  improvementSignals?: number;
  evidenceAtomIds?: string[];
  notes?: string[];
}

export interface DetectorStateWindow {
  id: string;
  kind: StateWindowKind;
  playerState?: PlayerRelativeStateClass;
  teamState?: TeamRelativeStateClass;
  startTimestampSeconds?: number;
  endTimestampSeconds?: number;
  playerLinkedNegativeEvents?: number;
  noReturnPunishEvents?: number;
  stabilizationSignals?: number;
  meaningfulTradeSignals?: number;
  initialDeficitOnly?: boolean;
  sourceConceptId?: ConceptId;
  evidenceAtomIds?: string[];
  notes?: string[];
}

export interface DetectorDeathContext {
  timestampSeconds: number;
  region?: MapRegion;
  isolated?: boolean;
  sideRegion?: boolean;
  denseTeamfight?: boolean;
  favourableTrade?: boolean;
  tradeValue?: DetectorTradeValue;
  sideAssignmentUncertain?: boolean;
  evidenceAtomIds?: string[];
  notes?: string[];
}

export interface DetectorContext {
  match?: ImportedMatchSummary;
  timeline?: TimelineAnalysisSummary;
  recentBundles?: ImportedMatchSignalBundle[];
  objectiveOutcomes?: DetectorObjectiveOutcome[];
  deathContexts?: DetectorDeathContext[];
  economyCheckpoints?: DetectorEconomyCheckpoint[];
  tradeWindows?: DetectorTradeWindow[];
  stateWindows?: DetectorStateWindow[];
  laneCheckpoints?: DetectorLaneCheckpoint[];
  visionFogContexts?: DetectorVisionFogContext[];
  shutdownEvents?: DetectorShutdownEvent[];
  itemTimingWindows?: DetectorItemTimingWindow[];
  junglePressureEvents?: DetectorJunglePressureEvent[];
  sideRotationWindows?: DetectorSideRotationWindow[];
  fightSelectionWindows?: DetectorFightSelectionWindow[];
  leadConversionWindows?: DetectorLeadConversionWindow[];
  debugEnabled?: boolean;
}

export interface ConceptCandidate {
  id: string;
  conceptId: ConceptId;
  status: DetectorCandidateStatus;
  episodeIds: string[];
  evidenceAtomIds: string[];
  secondaryConceptIds: ConceptId[];
  confidence: ConfidenceBreakdown;
  reason: string;
  score: number;
  suppressedBy?: ConceptId;
  handoffTo?: ConceptId;
  noCallReason?: NoCallReason;
  contradictionReasons?: string[];
  debug?: unknown;
}

export interface DetectorNoCall {
  id: string;
  conceptId: ConceptId;
  reason: NoCallReason;
  evidenceAtomIds: string[];
  context: string;
  debug?: unknown;
}

export interface DetectorRunResult {
  conceptId: ConceptId;
  evidenceAtoms: EvidenceAtom[];
  relationEdges: RelationEdge[];
  episodes: DerivedEpisode[];
  candidates: ConceptCandidate[];
  noCalls: DetectorNoCall[];
  ownerResolution: OwnerResolution;
  confidence: ConfidenceLevel;
}

export interface BuildDetectorEpisodeParams {
  id?: string;
  conceptId: ConceptId;
  episodeType: DerivedEpisodeType;
  evidenceAtomIds: string[];
  confidence?: ConfidenceBreakdown;
  noCallReason?: NoCallReason;
  debug?: unknown;
}
