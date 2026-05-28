import type { DeepConceptSpec } from "../concept-spec.types";
import type { ConceptId } from "../concept.types";

type ConfidenceLevel = "low" | "medium" | "high";
type FightSelectionOwnerConcept = ConceptId | "no_call";
type FightSelectionEpisode =
  | "objective_fight_absence"
  | "absent_from_meaningful_fight"
  | "late_rotation_to_fight"
  | "low_kp_context_signal"
  | "fight_selection_no_call"
  | "repeated_meaningful_fight_absence"
  | "improvement_check_with_fight_commitment_plan";
type FightSelectionNoCallReason =
  | "low_kp_only"
  | "fight_joinability_unknown"
  | "fight_cluster_ambiguous"
  | "teamfight_positioning_requires_replay"
  | "teleport_or_role_duty_unknown"
  | "side_assignment_primary"
  | "stronger_owner_concept"
  | "sample_too_small"
  | "timeline_quality_low"
  | "patch_context_mismatch"
  | "malformed_match_flag"
  | "role_context_uncertain";

type FightSelectionConceptSpec = DeepConceptSpec<{
  conceptId: "fight_selection";
  surfaceGate: {
    v1OwnerCardMinimumConfidence: ConfidenceLevel;
    lowConfidenceBehavior: string;
    productFacingOwnerCards: string;
  };
  hardGates: {
    v1ObjectiveOrStructureFightCentered: true;
    genericSkirmishesCanOwnInV1: false;
    lowKillParticipationAloneCanOwn: false;
    absentOrMateriallyLateFromMeaningfulJoinableFightRequired: true;
    joinedOnTimeExecutionIssueNoCallOrReplay: true;
    targetSelectionPositioningSpacingRequireReplayOrStrongContext: true;
  };
  fightSelectionModel: {
    requiredV1OwnershipQuestions: string[];
    lowKillParticipationSupportOnly: true;
    v1ObjectiveStructureCentered: true;
    denseTeamfightExecutionBecomesReplayOrNoCall: true;
  };
  secondaryTagCandidates: FightSelectionOwnerConcept[];
  strongerOwnerConcepts: FightSelectionOwnerConcept[];
  v1PositiveEpisodes: FightSelectionEpisode[];
  v1GuardedPositiveEpisodes: FightSelectionEpisode[];
  v1SupportOnlySignals: string[];
  v1NoCallSignals: string[];
  v1WeakeningEpisodes: FightSelectionEpisode[];
  laterEpisodes: FightSelectionEpisode[];
  noCallReasons: FightSelectionNoCallReason[];
  userFacingWordingTemplates: Record<ConfidenceLevel, string>;
}>;

export const fightSelectionSpec = {
  conceptId: "fight_selection",
  displayName: "Fight selection",
  definition:
    "fight_selection owns when a fight was meaningful and plausibly joinable, and the player was absent, materially late, or committed to a lower-value fight while higher stakes were elsewhere. It is attendance/commitment, not execution, low KP, positioning, target selection, or mechanics.",
  includes: [
    "Absence from meaningful objective or structure fights.",
    "Materially late arrival to joinable meaningful fights.",
    "Commitment to a lower-value fight while higher stakes were elsewhere.",
  ],
  excludes: [
    "Low kill participation alone.",
    "Generic skirmishes in V1.",
    "Teamfight positioning, target selection, spacing, or mechanics.",
    "Execution issues after the player joined on time.",
  ],
  ownerRule:
    "fight_selection owns only when a meaningful fight was joinable and the player was absent or materially late, with side trade and assignment explanations weaker.",
  surfaceGate: {
    v1OwnerCardMinimumConfidence: "medium",
    lowConfidenceBehavior:
      "Keep low-confidence fight selection as support context or replay prompts.",
    productFacingOwnerCards:
      "V1 surfaced fight_selection owner cards require meaningful objective/structure-centered joinability evidence.",
  },
  hardGates: {
    v1ObjectiveOrStructureFightCentered: true,
    genericSkirmishesCanOwnInV1: false,
    lowKillParticipationAloneCanOwn: false,
    absentOrMateriallyLateFromMeaningfulJoinableFightRequired: true,
    joinedOnTimeExecutionIssueNoCallOrReplay: true,
    targetSelectionPositioningSpacingRequireReplayOrStrongContext: true,
  },
  fightSelectionModel: {
    requiredV1OwnershipQuestions: [
      "Did the fight matter?",
      "Was it joinable?",
      "Was the player absent or materially late?",
      "Are side trade or assignment explanations weaker?",
    ],
    lowKillParticipationSupportOnly: true,
    v1ObjectiveStructureCentered: true,
    denseTeamfightExecutionBecomesReplayOrNoCall: true,
  },
  secondaryTagCandidates: [
    "side_rotation",
    "objective_setup",
    "teamfight_positioning",
    "death_timing",
    "no_call",
  ],
  strongerOwnerConcepts: [
    "side_rotation",
    "objective_setup",
    "teamfight_positioning",
    "death_timing",
    "no_call",
  ],
  suppressionRules: [
    "Suppress fight_selection when low KP is the only evidence.",
    "Suppress fight_selection when fight joinability is unknown.",
    "Suppress fight_selection when side assignment is primary.",
    "No-call or replay escalation when joined on time and remaining issue is execution, targeting, or spacing.",
  ],
  ownerHandoffRules: [
    "Hand off to side_rotation when side assignment explains absence or lateness.",
    "Hand off to objective_setup when setup window decisions are the stronger owner.",
    "Hand off to teamfight_positioning when execution or spacing requires replay/video.",
    "Hand off to death_timing when the core issue is a costly death timing event.",
  ],
  requiredEvidenceAtoms: [
    "meaningful_objective_or_structure_fight",
    "fight_joinability_supported",
    "player_absent_or_materially_late",
    "side_trade_or_assignment_weaker",
  ],
  supportingEvidenceAtoms: [
    "low_kp_context_signal",
    "objective_fight_absence",
    "late_rotation_to_fight",
    "local_recurrence",
  ],
  weakeningEvidenceAtoms: [
    "low_kp_only",
    "fight_joinability_unknown",
    "fight_cluster_ambiguous",
    "side_assignment_primary",
    "teamfight_positioning_requires_replay",
  ],
  v1PositiveEpisodes: [
    "objective_fight_absence",
    "absent_from_meaningful_fight",
    "late_rotation_to_fight",
  ],
  v1GuardedPositiveEpisodes: ["low_kp_context_signal"],
  v1SupportOnlySignals: [
    "low_kp_context_signal",
    "low kill participation",
    "generic fight absence without objective/structure context",
  ],
  v1NoCallSignals: [
    "low_kp_only",
    "fight_joinability_unknown",
    "fight_cluster_ambiguous",
    "teamfight_positioning_requires_replay",
    "teleport_or_role_duty_unknown",
    "side_assignment_primary",
    "stronger_owner_concept",
  ],
  v1WeakeningEpisodes: ["fight_selection_no_call"],
  laterEpisodes: [
    "repeated_meaningful_fight_absence",
    "improvement_check_with_fight_commitment_plan",
  ],
  relationTemplateIds: [
    "absence_from_joinable_objective_fight_to_fight_selection",
    "low_kp_stays_support_only",
    "side_assignment_suppresses_fight_selection_owner",
    "joined_on_time_execution_hands_off_to_replay",
  ],
  noCallReasons: [
    "low_kp_only",
    "fight_joinability_unknown",
    "fight_cluster_ambiguous",
    "teamfight_positioning_requires_replay",
    "teleport_or_role_duty_unknown",
    "side_assignment_primary",
    "stronger_owner_concept",
    "sample_too_small",
    "timeline_quality_low",
    "patch_context_mismatch",
    "malformed_match_flag",
    "role_context_uncertain",
  ],
  userFacingWordingTemplates: {
    low:
      "Fight selection may be context, but joinability or fight value is too uncertain for an owner card.",
    medium:
      "A meaningful joinable fight may be worth reviewing because attendance or timing was the clearest issue.",
    high:
      "Clear joinability and absence/late-arrival evidence strongly support fight selection as the review focus.",
  },
  debugOnlyFields: [
    "fight cluster membership",
    "joinability score",
    "objective/structure fight window",
    "player arrival timing trace",
    "side assignment competition score",
    "kill participation context",
    "owner competition scores",
    "confidence math internals",
  ],
  forbiddenClaims: [
    "Do not say low KP means bad teamfighting.",
    "Do not say bad teamfighting.",
    "Do not say you mispositioned.",
    "Do not say you should always join.",
    "Do not say you took the wrong target.",
    "Do not say bad macro.",
    "Do not say you threw.",
    "Do not say this definitely lost the game.",
  ],
  implementationBoundary: {
    v1: [
      "Fight selection is objective/structure-centered.",
      "Generic skirmishes do not own.",
      "Low KP alone never owns.",
      "Player must be absent or materially late from a meaningful joinable fight.",
    ],
    v1_5: [
      "Repeated meaningful fight absence trends.",
      "Better joinability scoring.",
      "Better side trade and assignment competition.",
    ],
    v2: [
      "Improvement checks with fight commitment plan.",
      "Replay/video target selection and positioning analysis.",
      "Stronger role duty and teleport context.",
    ],
    deferAvoid: [
      "Do not use low KP alone as ownership evidence.",
      "Do not claim target selection, positioning, or spacing without replay/video or strong context.",
      "Do not use generic bad teamfighting language.",
    ],
  },
} satisfies FightSelectionConceptSpec;
