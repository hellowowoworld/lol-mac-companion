import type { ConceptId } from "../concept.types";

type ConfidenceLevel = "low" | "medium" | "high";
type EarlyEconomyEpisode =
  | "low_checkpoint_economy"
  | "below_personal_baseline"
  | "economy_deficit_persisted"
  | "death_broke_economy_window"
  | "economy_recovered_after_deficit"
  | "roam_tradeoff_positive"
  | "intentional_tradeoff_possible"
  | "stronger_owner_concept"
  | "richer_comparable_cohorts"
  | "patch_aware_trend_refinement"
  | "improvement_check_with_focus_contract"
  | "lane_opponent_relative_economy";
type EconomyNoCallReason =
  | "checkpoint_data_missing"
  | "comparable_benchmark_missing"
  | "role_context_uncertain"
  | "support_or_jungle_expectation_mismatch"
  | "intentional_tradeoff_possible"
  | "lane_opponent_uncertain"
  | "stronger_owner_concept"
  | "sample_too_small"
  | "patch_context_mismatch";

type EarlyEconomyConceptSpec = {
  conceptId: "early_economy";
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
    roleAwareBenchmarkOrComparableCohortRequired: true;
    severeCheckpointOrPersistentDeficitRequired: true;
    supportJungleRoleAwareExpectationsRequired: true;
    positiveTradeoffSuppressesNonSevereDeficit: true;
    publicRankGlobalBenchmarkOwnershipAllowed: false;
  };
  secondaryTagCandidates: ConceptId[];
  strongerOwnerConcepts: ConceptId[];
  suppressionRules: string[];
  ownerHandoffRules: string[];
  requiredEvidenceAtoms: string[];
  supportingEvidenceAtoms: string[];
  weakeningEvidenceAtoms: string[];
  v1PositiveEpisodes: EarlyEconomyEpisode[];
  v1GuardedPositiveEpisodes: EarlyEconomyEpisode[];
  v1SupportOnlySignals: string[];
  v1NoCallSignals: string[];
  v1WeakeningEpisodes: EarlyEconomyEpisode[];
  laterEpisodes: EarlyEconomyEpisode[];
  relationTemplateIds: string[];
  noCallReasons: EconomyNoCallReason[];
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

export const earlyEconomySpec = {
  conceptId: "early_economy",
  displayName: "Early economy",
  definition:
    "early_economy owns when early resource state is clearly below valid role/champion/comparable expectation, without a stronger owner. It measures checkpoint output state, not presumed cause, and it is not generic farm better advice.",
  includes: [
    "10m and 15m CS, gold, XP, or level checkpoint deficits against a valid comparable baseline.",
    "Persistent early economy deficits across multiple checkpoints.",
    "Personal baseline deltas from local imported match history when sample quality is sufficient.",
    "Improvement-style recovery from an early deficit when the evidence is framed positively.",
  ],
  excludes: [
    "Generic farm better or CS better diagnosis.",
    "Single mild checkpoint dips with plausible tradeoff context.",
    "Support or jungle economy calls using solo-lane expectations.",
    "Public-rank or global benchmark ownership.",
  ],
  ownerRule:
    "early_economy owns only when role-aware checkpoint evidence shows a severe or persistent deficit and no stronger concept better explains the state.",
  surfaceGate: {
    v1OwnerCardMinimumConfidence: "medium",
    lowConfidenceBehavior:
      "Keep low-confidence economy calls internal or present them as checkpoint debug/review prompts.",
    productFacingOwnerCards:
      "V1 surfaced early_economy owner cards require valid role-aware benchmark or comparable personal cohort evidence.",
  },
  hardGates: {
    roleAwareBenchmarkOrComparableCohortRequired: true,
    severeCheckpointOrPersistentDeficitRequired: true,
    supportJungleRoleAwareExpectationsRequired: true,
    positiveTradeoffSuppressesNonSevereDeficit: true,
    publicRankGlobalBenchmarkOwnershipAllowed: false,
  },
  secondaryTagCandidates: [
    "reset_tempo",
    "lane_stability",
    "death_timing",
    "objective_setup",
    "jungle_pressure",
    "objective_trade",
    "play_behind",
    "champion_comfort",
  ],
  strongerOwnerConcepts: [
    "reset_tempo",
    "lane_stability",
    "death_timing",
    "objective_setup",
    "jungle_pressure",
    "objective_trade",
    "play_behind",
    "champion_comfort",
  ],
  suppressionRules: [
    "Suppress early_economy when reset_tempo explains the deficit through clean purchase or return timing evidence.",
    "Suppress early_economy when death_timing clearly owns the economy break window.",
    "Suppress early_economy when objective_trade or a positive roam tradeoff plausibly explains a non-severe deficit.",
    "Suppress early_economy when role context is uncertain or support/jungle expectations are mismatched.",
  ],
  ownerHandoffRules: [
    "Hand off to reset_tempo when spend timing or return timing is the strongest supported explanation.",
    "Hand off to death_timing when a costly death clearly broke the economy window.",
    "Hand off to objective_setup when the economy state is only downstream support for objective readiness.",
    "Hand off to jungle_pressure or lane_stability when matchup, jungle, or lane-state evidence is stronger.",
  ],
  requiredEvidenceAtoms: [
    "checkpoint_10_or_15_available",
    "role_context",
    "role_aware_personal_or_comparable_baseline",
    "severe_or_persistent_deficit",
  ],
  supportingEvidenceAtoms: [
    "full_game_cs_per_min",
    "role_champion_context_hint",
    "objective_readiness_support",
    "personal_checkpoint_history",
    "economy_recovery_after_deficit",
  ],
  weakeningEvidenceAtoms: [
    "positive_roam_tradeoff",
    "intentional_tradeoff_possible",
    "single_mild_checkpoint_dip",
    "missing_comparable_benchmark",
    "stronger_owner_concept_supported",
  ],
  v1PositiveEpisodes: [
    "low_checkpoint_economy",
    "below_personal_baseline",
    "economy_deficit_persisted",
  ],
  v1GuardedPositiveEpisodes: [
    "death_broke_economy_window",
    "economy_recovered_after_deficit",
  ],
  v1SupportOnlySignals: [
    "full-game cs_per_min",
    "role/champion context hints",
    "objective readiness support",
    "single mild checkpoint dip",
  ],
  v1NoCallSignals: [
    "support/jungle without proper role-aware cohort",
    "single mild checkpoint dip with plausible tradeoff",
    "missing comparable benchmark",
    "patch/data quality uncertainty",
  ],
  v1WeakeningEpisodes: [
    "roam_tradeoff_positive",
    "intentional_tradeoff_possible",
    "stronger_owner_concept",
  ],
  laterEpisodes: [
    "richer_comparable_cohorts",
    "patch_aware_trend_refinement",
    "improvement_check_with_focus_contract",
    "lane_opponent_relative_economy",
  ],
  relationTemplateIds: [
    "checkpoint_deficit_to_delayed_item_timing",
    "economy_deficit_to_lower_objective_readiness",
    "positive_tradeoff_suppresses_economy_owner",
    "death_window_handoff_to_death_timing",
  ],
  noCallReasons: [
    "checkpoint_data_missing",
    "comparable_benchmark_missing",
    "role_context_uncertain",
    "support_or_jungle_expectation_mismatch",
    "intentional_tradeoff_possible",
    "lane_opponent_uncertain",
    "stronger_owner_concept",
    "sample_too_small",
    "patch_context_mismatch",
  ],
  userFacingWordingTemplates: {
    low:
      "Early economy may be worth reviewing, but the current checkpoint comparison is too weak to own the review.",
    medium:
      "Your early checkpoints trailed a comparable baseline enough to make economy worth reviewing.",
    high:
      "Multiple early checkpoints strongly trailed a comparable baseline, making early economy a clear review focus.",
  },
  debugOnlyFields: [
    "raw checkpoint frames",
    "baseline cohort membership",
    "role expectation buckets",
    "checkpoint severity thresholds",
    "tradeoff suppression trace",
    "patch contamination flags",
    "owner competition scores",
    "confidence math internals",
  ],
  forbiddenClaims: [
    "Do not say farm better.",
    "Do not say CS better.",
    "Do not say you got gapped.",
    "Do not say bad macro.",
    "Do not say this one game proves a pattern.",
    "Do not infer cause from checkpoint output alone.",
  ],
  implementationBoundary: {
    v1: [
      "Owner-grade only with role-aware personal/comparable checkpoint baseline.",
      "Require severe single checkpoint deficit or persistent deficit across multiple checkpoints.",
      "Support and jungle require proper role-aware cohorts.",
      "Use economy_recovered_after_deficit only as positive/improvement framing.",
    ],
    v1_5: [
      "Richer comparable cohorts.",
      "Patch-aware trend refinement.",
      "Lane/opponent-relative economy when lane pairing is strong.",
    ],
    v2: [
      "Improvement checks with explicit focus contract.",
      "Replay/manual context for why economy changed.",
      "Better tradeoff quality modelling.",
    ],
    deferAvoid: [
      "Do not use public-rank/global benchmark ownership.",
      "Do not surface generic farm better advice.",
      "Do not apply solo-lane CS expectations to support or jungle.",
    ],
  },
} satisfies EarlyEconomyConceptSpec;
