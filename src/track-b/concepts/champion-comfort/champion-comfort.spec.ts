import type { ConceptDefinition } from "../concept.types";

export const championComfortSpec = {
  conceptId: "champion_comfort",
  displayName: "Champion Comfort",
  description:
    "Reviews recurring champion-role stability or volatility across meaningful local sample. It is not a one-game card and not a tiny-sample drop-this-champion claim.",
  ownerGrade: true,
  requiresTimeline: false,
  includes: [
    "Trend-only champion-role stability or volatility.",
    "Meaningful local sample on a champion-role pair.",
    "Repeated benchmark deltas across economy, death, objective, or lead patterns.",
    "Comfort-first queueing or review-order focus.",
    "Single-game mention only as context note, not ownership.",
    "Positive and negative trend framing when sample size supports it."
  ],
  excludes: [
    "One-game ownership.",
    "This champion is bad for you from tiny sample.",
    "Hard drop-this-champion language.",
    "Champion mechanics diagnosis without replay.",
    "Draft matchup ownership when weakness is clearly matchup-class specific."
  ],
  ownerRule:
    "champion_comfort owns only as a trend when meaningful local champion-role sample shows repeated stability or volatility across multiple signal families and draft_matchup is not the more specific explanation.",
  deferTo: ["draft_matchup", "lane_stability", "early_economy", "death_timing"],
  secondaryTagCandidates: [
    "early_economy",
    "death_timing",
    "lane_stability",
    "objective_setup",
    "draft_matchup",
    "lead_conversion"
  ],
  requiredEvidenceAtoms: ["champion_context", "role_context", "cohort_context"],
  supportingEvidenceAtoms: [
    "checkpoint_cs_10",
    "checkpoint_gold_10",
    "death_timestamp",
    "objective_timestamp",
    "objective_result",
    "player_relative_state",
    "patch_version"
  ],
  weakeningEvidenceAtoms: ["patch_version", "champion_context", "cohort_context"],
  derivedEpisodeTypes: [
    "below_personal_baseline",
    "low_checkpoint_economy",
    "death_with_no_trade",
    "objective_lost_after_death",
    "lane_checkpoint_deficit"
  ],
  relationTemplateIds: [
    "matchup_context_to_review_tag",
    "checkpoint_deficit_to_delayed_item_timing",
    "lane_checkpoint_gap_to_stability_review",
    "death_timing_to_map_punish_window",
    "missed_setup_to_objective_disadvantage"
  ],
  noCallReasons: [
    "sample_too_small",
    "patch_context_mismatch",
    "role_context_uncertain",
    "matchup_sample_too_small",
    "stronger_owner_concept",
    "one_game_only"
  ],
  forbiddenClaims: [
    "drop this champ",
    "this champ is bad for you",
    "you cannot play this champion",
    "champion diff",
    "you lost because of champion pick",
    "this one game proves champion comfort"
  ],
  trendLabels: ["recent_trend", "improvement_check", "stubborn_issue"],
  implementationBoundary: {
    v1: [
      "Use trend-only champion-role stability or volatility.",
      "Require meaningful champion-role sample.",
      "Use repeated benchmark deltas across economy, death, objective, or lead patterns.",
      "Allow comfort-first queueing or review-order focus.",
      "Use single-game mention only as context note, not ownership.",
      "Support positive and negative trend framing."
    ],
    v1_5: [
      "Improve champion-role cohort quality and patch compatibility.",
      "Separate champion-wide volatility from matchup-class specific issues."
    ],
    v2: [
      "Use replay, matchup-class registry, and user preference to refine champion comfort recommendations."
    ],
    deferAvoid: [
      "Do not create one-game champion comfort owner cards.",
      "Do not say this champion is bad for the player from tiny sample.",
      "Do not use hard drop-this-champion language.",
      "Do not diagnose mechanics without replay."
    ]
  },
  userFacingWordingTemplates: {
    low: "Champion comfort may be useful context, but the champion-role sample is not meaningful yet.",
    medium:
      "Recent local games on this champion-role pair show enough repeated signal movement to make comfort worth reviewing.",
    high: "A meaningful champion-role sample shows repeated stability or volatility across several signal families.",
    no_call:
      "This game can be noted as champion context, but one game is not enough for a champion comfort claim."
  },
  debugOnlyFields: [
    "champion-role cohort traces",
    "sample-size gates",
    "patch compatibility trace",
    "benchmark delta traces",
    "matchup-class suppression traces",
    "confidence internals",
    "contradiction traces",
    "owner-resolution traces"
  ]
} satisfies ConceptDefinition;
