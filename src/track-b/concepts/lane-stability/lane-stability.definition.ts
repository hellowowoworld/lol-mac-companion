import type { ConceptId } from "../concept.types";

type ConfidenceLevel = "low" | "medium" | "high";
type LaneStabilityEpisode =
  | "lane_checkpoint_deficit"
  | "lane_opponent_checkpoint_gap"
  | "lane_deficit_persisted"
  | "lane_deficit_recovered"
  | "first_death_lane_collapse"
  | "early_lane_death"
  | "weakside_tradeoff_positive"
  | "lane_stability_no_call"
  | "stronger_owner_concept"
  | "lane_opponent_refinement"
  | "bot_pairing_refinement"
  | "matchup_adjusted_lane_stability"
  | "improvement_check_with_lane_focus";
type LaneStabilityNoCallReason =
  | "lane_opponent_uncertain"
  | "role_context_uncertain"
  | "teamPosition_invalid_or_empty"
  | "lane_swap_possible"
  | "support_adc_pairing_ambiguous"
  | "weakside_or_tradeoff_possible"
  | "timeline_quality_low"
  | "stronger_owner_concept"
  | "wave_state_not_observable"
  | "checkpoint_data_missing"
  | "patch_context_mismatch";

type LaneStabilityConceptSpec = {
  conceptId: "lane_stability";
  displayName: string;
  definition: string;
  includes: string[];
  excludes: string[];
  ownerRule: string;
  surfaceGate: {
    v1OwnerCardMinimumConfidence: ConfidenceLevel;
    lowConfidenceBehavior: string;
    productFacingOwnerCards: string;
  };
  hardGates: {
    reliableLaneOpponentInferenceRequired: true;
    botLaneOwnerGradeRequiresHighConfidencePairing: true;
    mediumPairingMayOnlySupportOrTag: true;
    firstMajorSwingDeathTimingSuppressesOwner: true;
    explicitJunglePressureSuppressesOwner: true;
    positiveWeaksideTradeoffSuppressesOwner: true;
  };
  laneOpponentInferenceModel: {
    highConfidence: string[];
    mediumConfidence: string[];
    lowConfidence: string[];
    noCall: string[];
    botLane: string[];
  };
  secondaryTagCandidates: ConceptId[];
  strongerOwnerConcepts: ConceptId[];
  suppressionRules: string[];
  ownerHandoffRules: string[];
  requiredEvidenceAtoms: string[];
  supportingEvidenceAtoms: string[];
  weakeningEvidenceAtoms: string[];
  v1PositiveEpisodes: LaneStabilityEpisode[];
  v1GuardedPositiveEpisodes: LaneStabilityEpisode[];
  v1SupportOnlySignals: string[];
  v1NoCallSignals: string[];
  v1WeakeningEpisodes: LaneStabilityEpisode[];
  laterEpisodes: LaneStabilityEpisode[];
  relationTemplateIds: string[];
  noCallReasons: LaneStabilityNoCallReason[];
  userFacingWordingTemplates: Record<ConfidenceLevel, string>;
  debugOnlyFields: string[];
  forbiddenClaims: string[];
  implementationBoundary: {
    v1: string[];
    v1_5: string[];
    v2: string[];
    deferAvoid: string[];
  };
};

export const laneStabilitySpec = {
  conceptId: "lane_stability",
  displayName: "Lane stability",
  definition:
    "lane_stability owns when the main story is relative lane-state stability against the most likely direct counterpart. It is not generic you lost lane, global economy weakness without reliable lane pairing, jungle blame, matchup blame, or wave-state certainty.",
  includes: [
    "Reliable direct lane counterpart comparisons.",
    "Lane checkpoint deficits that persist or recover with enough evidence.",
    "Clean lane-opponent gaps where role and pairing confidence are high enough.",
    "Guarded early death-to-collapse relations only when death_timing is not stronger.",
  ],
  excludes: [
    "Generic you lost lane claims.",
    "Global economy weakness without reliable lane pairing.",
    "Jungle blame, matchup blame, or exact wave-state certainty.",
    "Bot-lane owner claims from coarse positions alone.",
  ],
  ownerRule:
    "lane_stability owns only when reliable lane-opponent inference and lane-relative evidence make lane stability the strongest supported story.",
  surfaceGate: {
    v1OwnerCardMinimumConfidence: "medium",
    lowConfidenceBehavior:
      "Keep low-confidence lane stability calls as secondary tags or review prompts.",
    productFacingOwnerCards:
      "Owner-grade V1 lane_stability cards require reliable lane-opponent inference and no stronger owner.",
  },
  hardGates: {
    reliableLaneOpponentInferenceRequired: true,
    botLaneOwnerGradeRequiresHighConfidencePairing: true,
    mediumPairingMayOnlySupportOrTag: true,
    firstMajorSwingDeathTimingSuppressesOwner: true,
    explicitJunglePressureSuppressesOwner: true,
    positiveWeaksideTradeoffSuppressesOwner: true,
  },
  laneOpponentInferenceModel: {
    highConfidence: [
      "Player and exactly one opponent have matching valid played-position fields.",
      "No empty or invalid role fields.",
      "No obvious lane-swap indicators.",
    ],
    mediumConfidence: [
      "One side has clean teamPosition and the other needs individualPosition or early 0-10m coarse position support.",
      "No strong swap signal.",
    ],
    lowConfidence: [
      "Bot-lane ambiguity.",
      "Early roam or swap pattern.",
      "Contradictory role fields.",
      "One side invalid.",
    ],
    noCall: [
      "Empty or invalid role fields on key participants.",
      "Multiple plausible opponents.",
      "Lane swap likely.",
      "Timeline quality low.",
    ],
    botLane: [
      "Owner-grade requires high-confidence pairing.",
      "Do not build owner-grade bot lane claims from coarse positions alone.",
    ],
  },
  secondaryTagCandidates: [
    "early_economy",
    "death_timing",
    "jungle_pressure",
    "draft_matchup",
    "objective_setup",
    "play_behind",
    "wave_state",
  ],
  strongerOwnerConcepts: [
    "early_economy",
    "death_timing",
    "jungle_pressure",
    "draft_matchup",
    "objective_setup",
    "play_behind",
    "wave_state",
  ],
  suppressionRules: [
    "Suppress lane_stability when reliable lane-opponent inference is missing.",
    "Suppress lane_stability when the first major swing is clearly death_timing.",
    "Suppress lane_stability when explicit jungle_pressure is the stronger story.",
    "Suppress lane_stability when positive weakside or team-value tradeoff is plausible and not contradicted.",
  ],
  ownerHandoffRules: [
    "Hand off to early_economy when only checkpoint output is reliable.",
    "Hand off to death_timing when a death clearly caused the first major swing.",
    "Hand off to jungle_pressure when explicit jungle-linked punish evidence owns.",
    "Hand off to draft_matchup when repeated comparable matchup history owns.",
  ],
  requiredEvidenceAtoms: [
    "reliable_lane_opponent_pairing",
    "lane_relative_checkpoint_data",
    "role_context_valid",
    "tradeoff_context_checked",
  ],
  supportingEvidenceAtoms: [
    "personal_baseline_deficit",
    "single_challenge_metric",
    "recovery_by_20",
    "matchup_context",
    "lane_opponent_checkpoint_gap",
  ],
  weakeningEvidenceAtoms: [
    "weakside_tradeoff_positive",
    "lane_swap_possible",
    "support_adc_pairing_ambiguous",
    "explicit_jungle_pressure",
    "stronger_owner_concept_supported",
  ],
  v1PositiveEpisodes: [
    "lane_checkpoint_deficit",
    "lane_opponent_checkpoint_gap",
    "lane_deficit_persisted",
    "lane_deficit_recovered",
  ],
  v1GuardedPositiveEpisodes: [
    "first_death_lane_collapse",
    "early_lane_death",
  ],
  v1SupportOnlySignals: [
    "personal-baseline deficit without direct reliable opponent pairing",
    "single challenge metrics",
    "recovery_by_20",
    "matchup context",
  ],
  v1NoCallSignals: [
    "lane_opponent_uncertain",
    "role_context_uncertain",
    "teamPosition_invalid_or_empty",
    "lane_swap_possible",
    "support_adc_pairing_ambiguous",
    "weakside_or_tradeoff_possible",
    "timeline_quality_low",
  ],
  v1WeakeningEpisodes: [
    "weakside_tradeoff_positive",
    "lane_stability_no_call",
    "stronger_owner_concept",
  ],
  laterEpisodes: [
    "lane_opponent_refinement",
    "bot_pairing_refinement",
    "matchup_adjusted_lane_stability",
    "improvement_check_with_lane_focus",
  ],
  relationTemplateIds: [
    "lane_checkpoint_gap_to_stability_review",
    "first_death_to_lane_collapse_when_death_timing_not_owner",
    "weakside_tradeoff_suppresses_lane_stability",
    "recovery_by_20_to_positive_stability_context",
  ],
  noCallReasons: [
    "lane_opponent_uncertain",
    "role_context_uncertain",
    "teamPosition_invalid_or_empty",
    "lane_swap_possible",
    "support_adc_pairing_ambiguous",
    "weakside_or_tradeoff_possible",
    "timeline_quality_low",
    "stronger_owner_concept",
    "wave_state_not_observable",
    "checkpoint_data_missing",
    "patch_context_mismatch",
  ],
  userFacingWordingTemplates: {
    low:
      "Lane stability may be worth reviewing, but opponent pairing or context is too uncertain for an owner card.",
    medium:
      "Relative lane checkpoints suggest lane stability may be worth reviewing.",
    high:
      "Reliable lane-opponent evidence strongly supports lane stability as the review focus.",
  },
  debugOnlyFields: [
    "lane opponent candidate list",
    "teamPosition and individualPosition fields",
    "early position support trace",
    "lane swap indicators",
    "bot pairing confidence",
    "weakside tradeoff trace",
    "owner competition scores",
    "confidence math internals",
  ],
  forbiddenClaims: [
    "Do not say you lost lane.",
    "Do not say you got gapped.",
    "Do not say bad matchup.",
    "Do not say play safer.",
    "Do not make jungle blame from lane stability evidence.",
    "Do not claim wave-state certainty from lane checkpoints.",
  ],
  implementationBoundary: {
    v1: [
      "Owner-grade only with reliable lane-opponent inference.",
      "Bot-lane owner-grade requires high-confidence pairing.",
      "Medium pairing may support/tag but cannot produce high-confidence one-game owner card.",
      "first_death_lane_collapse only when death_timing is not stronger.",
    ],
    v1_5: [
      "Better lane opponent refinement.",
      "Bot pairing refinement.",
      "Matchup-adjusted lane stability.",
    ],
    v2: [
      "Improvement checks with lane focus.",
      "Replay/manual lane context.",
      "Richer weakside and matchup tradeoff modelling.",
    ],
    deferAvoid: [
      "Do not say you lost lane.",
      "Do not build owner-grade bot lane claims from coarse positions alone.",
      "Do not use lane_stability for jungle blame, matchup blame, or wave certainty.",
    ],
  },
} satisfies LaneStabilityConceptSpec;
