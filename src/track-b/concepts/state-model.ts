export const relativeStateClasses = [
  "ahead",
  "slight_ahead",
  "even",
  "slight_behind",
  "behind",
  "unknown",
] as const;

export type PlayerRelativeStateClass = (typeof relativeStateClasses)[number];
export type TeamRelativeStateClass = (typeof relativeStateClasses)[number];

export const teamShapeTags = [
  "player_ahead_team_behind",
  "player_behind_team_ahead",
  "isolated_ahead_on_losing_team",
  "isolated_behind_on_winning_team",
  "one_fed_player_on_losing_team",
  "one_weak_player_on_winning_team",
  "aligned_ahead",
  "aligned_behind",
  "balanced",
  "unknown",
] as const;

export type TeamShapeTag = (typeof teamShapeTags)[number];

export const stateWindowKinds = [
  "confirmed_ahead_state",
  "confirmed_behind_state",
  "even_state",
  "unknown_state",
] as const;

export type StateWindowKind = (typeof stateWindowKinds)[number];

export const conceptEventLinkageKinds = [
  "explicit_event_linkage",
  "player_linked_negative_card",
  "player_linked_positive_card",
  "team_context_only",
  "unlinked",
  "unknown",
] as const;

export type ConceptEventLinkageKind =
  (typeof conceptEventLinkageKinds)[number];

export const tradeAssessmentStatuses = [
  "meaningful_trade",
  "no_meaningful_trade",
  "uncertain_trade",
  "unknown",
] as const;

export type TradeAssessmentStatus =
  (typeof tradeAssessmentStatuses)[number];

export const fightJoinabilityStatuses = [
  "joinable_fight",
  "not_joinable",
  "unknown_joinability",
  "replay_required",
] as const;

export type FightJoinabilityStatus =
  (typeof fightJoinabilityStatuses)[number];

export const contestabilityStatuses = [
  "contestable",
  "not_contestable",
  "contestability_unknown",
] as const;

export type ContestabilityStatus = (typeof contestabilityStatuses)[number];

export interface RelativeStateSnapshot {
  player: PlayerRelativeStateClass;
  team: TeamRelativeStateClass;
  sourceEvidenceAtomIds: string[];
  notes?: string[];
}

export interface TeamShapeContext {
  alliedAheadCount: number;
  alliedEvenCount: number;
  alliedBehindCount: number;
  isolatedAheadPlayer: boolean;
  isolatedBehindPlayer: boolean;
  unknownStateCount: number;
  shapeTags?: TeamShapeTag[];
  sourceEvidenceAtomIds: string[];
  notes?: string[];
}

export interface StateWindowContext {
  id: string;
  kind: StateWindowKind;
  playerState: PlayerRelativeStateClass;
  teamState: TeamRelativeStateClass;
  teamShape: TeamShapeContext;
  startTimestampSeconds?: number;
  endTimestampSeconds?: number;
  sourceEvidenceAtomIds: string[];
  notes?: string[];
}

export interface SharedWindowAssessment {
  eventLinkage: ConceptEventLinkageKind;
  tradeStatus: TradeAssessmentStatus;
  fightJoinability: FightJoinabilityStatus;
  contestability: ContestabilityStatus;
  sourceEvidenceAtomIds: string[];
  notes?: string[];
}

export const unknownRelativeStateSnapshot: RelativeStateSnapshot = {
  player: "unknown",
  team: "unknown",
  sourceEvidenceAtomIds: [],
};

export const defaultTeamShapeContext: TeamShapeContext = {
  alliedAheadCount: 0,
  alliedEvenCount: 0,
  alliedBehindCount: 0,
  isolatedAheadPlayer: false,
  isolatedBehindPlayer: false,
  unknownStateCount: 5,
  shapeTags: ["unknown"],
  sourceEvidenceAtomIds: [],
};

export const unknownSharedWindowAssessment: SharedWindowAssessment = {
  eventLinkage: "unknown",
  tradeStatus: "unknown",
  fightJoinability: "unknown_joinability",
  contestability: "contestability_unknown",
  sourceEvidenceAtomIds: [],
};
