import type { ConceptDefinition } from "../concept.types";

export const earlyEconomySpec = {
  conceptId: "early_economy",
  displayName: "Early Economy",
  description:
    "Reviews early checkpoint resource state against valid role-aware personal or comparable expectations. It measures output state, not the cause of that state.",
  ownerGrade: true,
  requiresTimeline: true,
  includes: [
    "10, 15, and later 20 minute checkpoint deficits when role-aware comparison is valid.",
    "Personal or comparable baseline comparison for CS, gold, XP, or level.",
    "Persistence versus recovery across multiple checkpoints.",
    "Death-linked redirect support when death_timing is the stronger explanation.",
    "Objective readiness support as context, not default objective blame.",
    "Improvement check support when a prior economy focus exists."
  ],
  excludes: [
    "Exact wave-state blame.",
    "Reset-timing ownership when reset_tempo is better supported.",
    "Public-rank or global benchmark owner logic.",
    "Support or jungle owner calls without a role-aware cohort.",
    "Simple low farm claims without context."
  ],
  ownerRule:
    "early_economy owns only when early checkpoint output is clearly below a valid role-aware personal or comparable baseline and no stronger cause or intentional tradeoff better explains the deficit.",
  deferTo: [
    "reset_tempo",
    "lane_stability",
    "death_timing",
    "objective_setup",
    "jungle_pressure",
    "objective_trade",
    "play_behind",
    "champion_comfort"
  ],
  secondaryTagCandidates: [
    "lane_stability",
    "death_timing",
    "objective_setup",
    "reset_tempo",
    "play_behind",
    "jungle_pressure",
    "objective_trade"
  ],
  requiredEvidenceAtoms: ["role_context", "timeline_quality_flag"],
  supportingEvidenceAtoms: [
    "checkpoint_cs_10",
    "checkpoint_cs_15",
    "checkpoint_gold_10",
    "checkpoint_gold_15",
    "checkpoint_xp_10",
    "checkpoint_xp_15",
    "checkpoint_level_10",
    "checkpoint_level_15",
    "cohort_context",
    "death_timestamp",
    "trade_value"
  ],
  weakeningEvidenceAtoms: ["trade_value", "side_assignment", "role_context"],
  derivedEpisodeTypes: [
    "low_checkpoint_economy",
    "below_personal_baseline",
    "economy_deficit_persisted"
  ],
  relationTemplateIds: [
    "checkpoint_deficit_to_delayed_item_timing",
    "economy_deficit_to_lower_objective_readiness",
    "death_timing_to_map_punish_window",
    "lane_checkpoint_gap_to_stability_review"
  ],
  noCallReasons: [
    "checkpoint_data_missing",
    "sample_too_small",
    "role_context_uncertain",
    "patch_context_mismatch",
    "stronger_owner_concept",
    "trade_value_uncertain"
  ],
  forbiddenClaims: [
    "farm better",
    "CS better",
    "you got gapped",
    "bad macro",
    "this one game proves a pattern",
    "you lost because"
  ],
  trendLabels: ["single_match", "recent_trend", "improvement_check"],
  implementationBoundary: {
    v1: [
      "Use role-aware checkpoint deficits at 10 and 15 minutes; 20 minute support may be added when checkpoint quality is clean.",
      "Require personal or comparable role-aware baseline comparison for owner-grade calls.",
      "Track persistence versus recovery across checkpoints.",
      "Use death-linked evidence as redirect support when death_timing better explains the economy drop.",
      "Use objective readiness only as tag or context.",
      "Support improvement checks after a prior early-economy focus.",
      "Apply support and jungle cohort caution; they must not inherit solo-lane CS expectations."
    ],
    v1_5: [
      "Add stronger comparable cohorts by champion and role.",
      "Integrate lane/head-to-head context as support without forcing lane blame."
    ],
    v2: [
      "Use replay or richer event streams to evaluate wave state, resets, roams, and intentional sacrifices."
    ],
    deferAvoid: [
      "Do not claim exact wave-state issues.",
      "Do not own reset timing when reset_tempo has clean item-event support.",
      "Do not use public-rank or global benchmark owner logic.",
      "Do not create support or jungle owner calls without role-aware cohort support."
    ]
  },
  userFacingWordingTemplates: {
    low: "The early economy checkpoints are worth checking, but the comparison data is still thin.",
    medium:
      "The early economy checkpoints trailed a role-aware local baseline enough to make this a useful review focus.",
    high: "Recent local history shows repeated early economy checkpoint gaps against comparable role context.",
    no_call:
      "The economy values are visible, but the role, cohort, or tradeoff context is too uncertain for a coaching claim."
  },
  debugOnlyFields: [
    "raw checkpoint frames",
    "cohort selection traces",
    "role normalization trace",
    "confidence internals",
    "anomaly flags",
    "suppression traces",
    "contradiction lists",
    "owner resolution traces"
  ]
} satisfies ConceptDefinition;
