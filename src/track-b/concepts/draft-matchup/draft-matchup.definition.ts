import type { ConceptId } from "../concept.types";

type ConfidenceLevel = "low" | "medium" | "high";
type DraftMatchupOwnerConcept = ConceptId | "no_call";
type DraftMatchupEpisode =
  | "matchup_context_warning"
  | "matchup_history_pattern"
  | "draft_matchup_no_call"
  | "patch_compatible_matchup_trend"
  | "champion_role_cohort_refinement"
  | "improvement_check_with_matchup_plan";
type DraftMatchupNoCallReason =
  | "one_game_only"
  | "matchup_sample_too_small"
  | "patch_context_mismatch"
  | "champion_role_cohort_missing"
  | "matchup_class_untrusted"
  | "stronger_owner_concept";

type DraftMatchupConceptSpec = {
  conceptId: "draft_matchup";
  displayName: string;
  definition: string;
  includes: string[];
  excludes: string[];
  ownerRule: string;
  surfaceGate: {
    v1OwnerCardMinimumConfidence: ConfidenceLevel;
    currentMatchSurface: "context_tag_only";
    lowConfidenceBehavior: string;
  };
  hardGates: {
    oneGameOwnerGradeAllowed: false;
    currentMatchContextOnly: true;
    localComparableHistoryRequiredForOwnerGrade: true;
    matchupClassRegistryRequiredForOwnerGradeTrend: true;
    championWideWeaknessHandsOffToChampionComfort: true;
    inGameLaneExecutionHandsOffToLaneStability: true;
    checkpointOnlyWeaknessHandsOffToEarlyEconomy: true;
  };
  draftMatchupModel: {
    matchupClassRegistryRequiredForOwnerGradeTrend: true;
    patchCompatibleCohortsRequired: true;
    oneGameContextOnly: true;
    repeatedComparableHistoryRequired: true;
    championWideWeaknessHandsOffTo: "champion_comfort";
    localTrendOnlyNoGlobalMatchupClaims: true;
  };
  secondaryTagCandidates: DraftMatchupOwnerConcept[];
  strongerOwnerConcepts: DraftMatchupOwnerConcept[];
  suppressionRules: string[];
  ownerHandoffRules: string[];
  requiredEvidenceAtoms: string[];
  supportingEvidenceAtoms: string[];
  weakeningEvidenceAtoms: string[];
  v1PositiveEpisodes: DraftMatchupEpisode[];
  v1GuardedPositiveEpisodes: DraftMatchupEpisode[];
  v1SupportOnlySignals: string[];
  v1ContextEpisodes: DraftMatchupEpisode[];
  v1NoCallSignals: string[];
  v1WeakeningEpisodes: DraftMatchupEpisode[];
  laterEpisodes: DraftMatchupEpisode[];
  relationTemplateIds: string[];
  noCallReasons: DraftMatchupNoCallReason[];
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

export const draftMatchupSpec = {
  conceptId: "draft_matchup",
  displayName: "Draft matchup",
  definition:
    "draft_matchup is context/trend logic about champion-role and matchup-class expectations. It is not one-game matchup blame, counterpick diff, or draft lost the game.",
  includes: [
    "Current-match matchup context warnings as context/tag only.",
    "Repeated local comparable matchup history when patch-compatible and registry-backed.",
    "Champion-role cohort context when trusted enough for trend support.",
  ],
  excludes: [
    "One-game owner-grade matchup blame.",
    "Global matchup claims.",
    "Counterpick diff or draft lost game claims.",
    "Champion-wide weakness that should hand off to champion_comfort.",
  ],
  ownerRule:
    "draft_matchup does not own current-match cards from one game; owner-grade draft_matchup requires local comparable history and a trusted matchup-class registry.",
  surfaceGate: {
    v1OwnerCardMinimumConfidence: "medium",
    currentMatchSurface: "context_tag_only",
    lowConfidenceBehavior:
      "Keep draft matchup as context/tag only until repeated comparable history exists.",
  },
  hardGates: {
    oneGameOwnerGradeAllowed: false,
    currentMatchContextOnly: true,
    localComparableHistoryRequiredForOwnerGrade: true,
    matchupClassRegistryRequiredForOwnerGradeTrend: true,
    championWideWeaknessHandsOffToChampionComfort: true,
    inGameLaneExecutionHandsOffToLaneStability: true,
    checkpointOnlyWeaknessHandsOffToEarlyEconomy: true,
  },
  draftMatchupModel: {
    matchupClassRegistryRequiredForOwnerGradeTrend: true,
    patchCompatibleCohortsRequired: true,
    oneGameContextOnly: true,
    repeatedComparableHistoryRequired: true,
    championWideWeaknessHandsOffTo: "champion_comfort",
    localTrendOnlyNoGlobalMatchupClaims: true,
  },
  secondaryTagCandidates: [
    "champion_comfort",
    "lane_stability",
    "early_economy",
    "no_call",
  ],
  strongerOwnerConcepts: [
    "champion_comfort",
    "lane_stability",
    "early_economy",
    "no_call",
  ],
  suppressionRules: [
    "Suppress owner-grade draft_matchup from one game.",
    "Suppress draft_matchup when matchup sample is too small.",
    "Suppress draft_matchup when matchup class is untrusted or patch context mismatches.",
    "Suppress draft_matchup when champion_comfort, lane_stability, or early_economy is stronger.",
  ],
  ownerHandoffRules: [
    "Hand off champion-wide weakness to champion_comfort.",
    "Hand off in-game lane execution to lane_stability.",
    "Hand off checkpoint-only weakness to early_economy.",
    "Hand off unsupported matchup claims to no_call.",
  ],
  requiredEvidenceAtoms: [
    "local_comparable_history",
    "trusted_matchup_class_registry",
    "patch_compatible_cohort",
    "champion_role_context",
  ],
  supportingEvidenceAtoms: [
    "matchup_context_warning",
    "champion_role_cohort",
    "local_matchup_trend",
    "manual_matchup_context",
  ],
  weakeningEvidenceAtoms: [
    "one_game_only",
    "matchup_sample_too_small",
    "patch_context_mismatch",
    "matchup_class_untrusted",
    "stronger_owner_concept_supported",
  ],
  v1PositiveEpisodes: [],
  v1GuardedPositiveEpisodes: ["matchup_history_pattern"],
  v1SupportOnlySignals: [
    "matchup_context_warning",
    "champion-role context",
    "manual matchup note",
  ],
  v1ContextEpisodes: ["matchup_context_warning"],
  v1NoCallSignals: [
    "one_game_only",
    "matchup_sample_too_small",
    "patch_context_mismatch",
    "champion_role_cohort_missing",
    "matchup_class_untrusted",
    "stronger_owner_concept",
  ],
  v1WeakeningEpisodes: ["draft_matchup_no_call"],
  laterEpisodes: [
    "matchup_history_pattern",
    "patch_compatible_matchup_trend",
    "champion_role_cohort_refinement",
    "improvement_check_with_matchup_plan",
  ],
  relationTemplateIds: [
    "matchup_context_to_review_tag",
    "repeated_local_matchup_history_to_trend",
    "champion_wide_weakness_handoff_to_champion_comfort",
    "lane_execution_handoff_to_lane_stability",
  ],
  noCallReasons: [
    "one_game_only",
    "matchup_sample_too_small",
    "patch_context_mismatch",
    "champion_role_cohort_missing",
    "matchup_class_untrusted",
    "stronger_owner_concept",
  ],
  userFacingWordingTemplates: {
    low:
      "Matchup context may be relevant, but one game is not enough for a matchup claim.",
    medium:
      "Local comparable history may make this matchup class worth reviewing as a trend.",
    high:
      "Repeated local, patch-compatible history strongly supports this matchup class as a trend context.",
  },
  debugOnlyFields: [
    "matchup class registry key",
    "local comparable match IDs",
    "patch compatibility flags",
    "champion-role cohort membership",
    "sample size thresholds",
    "owner competition scores",
    "confidence math internals",
  ],
  forbiddenClaims: [
    "Do not say bad matchup.",
    "Do not say counterpick diff.",
    "Do not say draft lost the game.",
    "Do not say this matchup always loses lane.",
    "Do not say this single game proves a matchup problem.",
    "Do not make global matchup claims from local data.",
  ],
  implementationBoundary: {
    v1: [
      "Current-match draft_matchup is context/tag only.",
      "No one-game owner-grade matchup cards.",
      "matchup_context_warning only as support/context.",
    ],
    v1_5: [
      "matchup_history_pattern only with repeated comparable local history.",
      "Requires matchup-class registry and patch-compatible cohorts.",
      "No stronger owner may be present.",
    ],
    v2: [
      "Champion-role cohort refinement.",
      "Improvement checks with matchup plan.",
      "Richer draft and team composition context.",
    ],
    deferAvoid: [
      "Do not say counterpick diff.",
      "Do not say draft lost the game.",
      "Do not create global matchup claims.",
    ],
  },
} satisfies DraftMatchupConceptSpec;
