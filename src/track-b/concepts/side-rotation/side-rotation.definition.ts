import type { DeepConceptSpec } from "../concept-spec.types";
import type { ConceptId } from "../concept.types";

type ConfidenceLevel = "low" | "medium" | "high";
type SideRotationEpisode =
  | "side_lane_overstay"
  | "side_absent_no_trade"
  | "late_rotation_to_fight"
  | "legitimate_side_trade"
  | "side_rotation_no_call"
  | "repeated_late_side_rotation"
  | "improvement_check_with_rotation_plan";
type SideRotationNoCallReason =
  | "side_assignment_uncertain"
  | "cross_map_trade_uncertain"
  | "teleport_or_role_duty_unknown"
  | "position_snapshot_low_quality"
  | "play_behind_plausible"
  | "stronger_owner_concept"
  | "objective_link_too_weak"
  | "timeline_quality_low"
  | "sample_too_small"
  | "patch_context_mismatch"
  | "role_context_uncertain";

type SideRotationConceptSpec = DeepConceptSpec<{
  conceptId: "side_rotation";
  surfaceGate: {
    v1OwnerCardMinimumConfidence: ConfidenceLevel;
    lowConfidenceBehavior: string;
    productFacingOwnerCards: string;
  };
  hardGates: {
    clearSideAssignmentRequired: true;
    meaningfulMapEventRequired: true;
    noMeaningfulCrossMapTradeRequired: true;
    cleanSingleMatchOwnershipRequired: true;
    plateOnlyTradeEnoughForV1MeaningfulTrade: false;
    impossibleContestBlocksOwnerGrade: true;
    alwaysGroupClaimAllowed: false;
  };
  sideRotationModel: {
    requiredV1OwnershipQuestions: string[];
    sideLaneFlagAloneEnough: false;
    plateOnlyTradesSupportOnly: true;
    positionQualityMinimum: "medium";
    preferredSingleMatchPositionQuality: "high";
  };
  tradeValueTaxonomy: {
    meaningfulV1PositiveOrSuppression: string[];
    supportOnlyOrInsufficient: string[];
  };
  secondaryTagCandidates: ConceptId[];
  strongerOwnerConcepts: ConceptId[];
  v1PositiveEpisodes: SideRotationEpisode[];
  v1GuardedPositiveEpisodes: SideRotationEpisode[];
  v1SupportOnlySignals: string[];
  v1NoCallSignals: string[];
  v1WeakeningEpisodes: SideRotationEpisode[];
  laterEpisodes: SideRotationEpisode[];
  noCallReasons: SideRotationNoCallReason[];
  userFacingWordingTemplates: Record<ConfidenceLevel, string>;
}>;

export const sideRotationSpec = {
  conceptId: "side_rotation",
  displayName: "Side rotation",
  definition:
    "side_rotation owns when side-lane assignment or collapse timing causes a meaningful missed objective/fight or side-lane punish without compensating map value. It is not you should have grouped, generic split-push blame, or wave-state certainty.",
  includes: [
    "Side-lane overstay before a meaningful objective, fight, or structure event.",
    "Side absence without a meaningful cross-map trade.",
    "Late rotation to a fight only when side assignment clearly caused the late arrival.",
  ],
  excludes: [
    "Generic always group advice.",
    "Split-push blame without trade-value comparison.",
    "Plate-only trades as meaningful V1 compensation.",
    "Wave-state certainty from position snapshots alone.",
  ],
  ownerRule:
    "side_rotation owns only when side assignment is clear, a meaningful map event exists, and no meaningful compensating trade is supported.",
  surfaceGate: {
    v1OwnerCardMinimumConfidence: "medium",
    lowConfidenceBehavior:
      "Keep low-confidence side rotation calls as support context or replay prompts.",
    productFacingOwnerCards:
      "V1 surfaced side_rotation owner cards require clear side assignment and meaningful event/trade evaluation.",
  },
  hardGates: {
    clearSideAssignmentRequired: true,
    meaningfulMapEventRequired: true,
    noMeaningfulCrossMapTradeRequired: true,
    cleanSingleMatchOwnershipRequired: true,
    plateOnlyTradeEnoughForV1MeaningfulTrade: false,
    impossibleContestBlocksOwnerGrade: true,
    alwaysGroupClaimAllowed: false,
  },
  sideRotationModel: {
    requiredV1OwnershipQuestions: [
      "Was the player actually on side?",
      "Was there a meaningful objective/fight/structure event?",
      "Was there no meaningful compensating trade?",
    ],
    sideLaneFlagAloneEnough: false,
    plateOnlyTradesSupportOnly: true,
    positionQualityMinimum: "medium",
    preferredSingleMatchPositionQuality: "high",
  },
  tradeValueTaxonomy: {
    meaningfulV1PositiveOrSuppression: [
      "full tower",
      "inhibitor",
      "major objective",
      "clear structure/objective gain in same window",
    ],
    supportOnlyOrInsufficient: [
      "plate-only gain",
      "small farm swing",
      "soft tempo guess",
      "speculative reset value",
    ],
  },
  secondaryTagCandidates: [
    "objective_trade",
    "objective_setup",
    "fight_selection",
    "death_timing",
    "wave_state",
    "play_behind",
  ],
  strongerOwnerConcepts: [
    "objective_trade",
    "objective_setup",
    "fight_selection",
    "death_timing",
    "wave_state",
    "play_behind",
  ],
  suppressionRules: [
    "Suppress side_rotation when side assignment is uncertain.",
    "Suppress side_rotation when a meaningful cross-map trade is supported.",
    "Suppress side_rotation when contest was not meaningful or objective was impossible.",
    "Suppress side_rotation when play_behind or objective_setup better explains the choice.",
  ],
  ownerHandoffRules: [
    "Hand off to objective_trade when a meaningful side trade is supported.",
    "Hand off to objective_setup when pre-objective readiness is the stronger owner.",
    "Hand off to fight_selection when joinability and fight commitment are the main story.",
    "Hand off to wave_state only as prompt/tag unless replay/manual context confirms wave state.",
  ],
  requiredEvidenceAtoms: [
    "side_assignment_clear",
    "meaningful_map_event",
    "cross_map_trade_evaluated",
    "position_quality_medium_or_better",
  ],
  supportingEvidenceAtoms: [
    "side_lane_flag",
    "objective_side_alignment",
    "role_context",
    "local_recurrence",
    "late_rotation_to_fight",
  ],
  weakeningEvidenceAtoms: [
    "legitimate_side_trade",
    "side_assignment_uncertain",
    "cross_map_trade_uncertain",
    "teleport_or_role_duty_unknown",
    "play_behind_plausible",
  ],
  v1PositiveEpisodes: [
    "side_lane_overstay",
    "side_absent_no_trade",
  ],
  v1GuardedPositiveEpisodes: ["late_rotation_to_fight"],
  v1SupportOnlySignals: [
    "side_lane_flag alone",
    "plate-only trade value",
    "objective-side alignment",
    "role context",
    "local recurrence",
  ],
  v1NoCallSignals: [
    "side_assignment_uncertain",
    "cross_map_trade_uncertain",
    "teleport_or_role_duty_unknown",
    "position_snapshot_low_quality",
    "play_behind_plausible",
    "stronger_owner_concept",
  ],
  v1WeakeningEpisodes: ["legitimate_side_trade"],
  laterEpisodes: [
    "repeated_late_side_rotation",
    "improvement_check_with_rotation_plan",
  ],
  relationTemplateIds: [
    "side_absence_to_objective_loss_without_trade",
    "side_overstay_to_late_rotation",
    "legitimate_side_trade_suppresses_rotation_owner",
    "plate_only_trade_stays_support_only",
  ],
  noCallReasons: [
    "side_assignment_uncertain",
    "cross_map_trade_uncertain",
    "teleport_or_role_duty_unknown",
    "position_snapshot_low_quality",
    "play_behind_plausible",
    "stronger_owner_concept",
    "objective_link_too_weak",
    "timeline_quality_low",
    "sample_too_small",
    "patch_context_mismatch",
    "role_context_uncertain",
  ],
  userFacingWordingTemplates: {
    low:
      "Side rotation may be context, but side assignment or trade value is too uncertain for an owner card.",
    medium:
      "Side assignment timing may have reduced your ability to affect a meaningful map event.",
    high:
      "Clear side assignment and trade evidence strongly support side rotation as the review focus.",
  },
  debugOnlyFields: [
    "raw position snapshots",
    "side assignment trace",
    "position quality flags",
    "cross-map trade score",
    "objective/fight/structure event window",
    "teleport and role duty assumptions",
    "owner competition scores",
    "confidence math internals",
  ],
  forbiddenClaims: [
    "Do not say you should have grouped.",
    "Do not say split pushing was wrong.",
    "Do not say you abandoned your team.",
    "Do not say you should always join.",
    "Do not say bad macro.",
    "Do not say you threw.",
    "Do not say this definitely lost the game.",
  ],
  implementationBoundary: {
    v1: [
      "Owner-grade requires clear side assignment, meaningful map event, and no meaningful trade.",
      "Single-match ownership should require clean side assignment or strong objective/structure-linked event.",
      "Plate-only trades are support-only or insufficient.",
      "No always group claims.",
    ],
    v1_5: [
      "Better position snapshot quality scoring.",
      "Richer trade-value taxonomy.",
      "Local recurrence for late rotations.",
    ],
    v2: [
      "Improvement checks with rotation plan.",
      "Replay/manual side assignment confirmation.",
      "Role-duty and teleport context refinement.",
    ],
    deferAvoid: [
      "Do not say you should have grouped.",
      "Do not treat side_lane_flag alone as owner-grade.",
      "Do not use plate-only gains as meaningful V1 trade value.",
    ],
  },
} satisfies SideRotationConceptSpec;
