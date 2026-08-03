import type { ConceptDefinition } from "../concept.types";

export const draftMatchupSpec = {
  conceptId: "draft_matchup",
  displayName: "Draft Matchup",
  description:
    "Provides champion-role and matchup-class context for review. It is context-first in V1 and may own only as a trend when repeated comparable local history supports it.",
  ownerGrade: true,
  requiresTimeline: false,
  includes: [
    "Opponent champion-role context as support or context.",
    "Matchup-class tag or context on another concept owner's card.",
    "No-call or tag-only handling for single games.",
    "Repeated same-role matchup-class underperformance in later phases when sample size and patch context are credible.",
    "Trend-level ownership only when local matchup-class history is repeated and no stronger owner explains the result."
  ],
  excludes: [
    "One-game bad matchup ownership.",
    "Counterpick blame.",
    "Draft lost the game claims.",
    "Unwinnable matchup claims.",
    "Live recommendations.",
    "Claims that Riot provides a canonical matchup outcome."
  ],
  ownerRule:
    "draft_matchup remains context or tag-only in V1 and may own later only with repeated comparable local matchup-class history, patch-aware cohorts, and no stronger champion_comfort, lane_stability, or early_economy owner.",
  deferTo: ["champion_comfort", "lane_stability", "early_economy"],
  secondaryTagCandidates: ["lane_stability", "champion_comfort", "early_economy"],
  requiredEvidenceAtoms: ["champion_context", "role_context", "cohort_context"],
  supportingEvidenceAtoms: [
    "patch_version",
    "lane_opponent_pairing",
    "checkpoint_cs_10",
    "checkpoint_gold_10",
    "checkpoint_xp_10",
    "death_timestamp"
  ],
  weakeningEvidenceAtoms: ["patch_version", "lane_opponent_pairing", "role_context"],
  derivedEpisodeTypes: [
    "matchup_context_warning",
    "lane_checkpoint_deficit",
    "below_personal_baseline"
  ],
  relationTemplateIds: [
    "matchup_context_to_review_tag",
    "lane_checkpoint_gap_to_stability_review",
    "checkpoint_deficit_to_delayed_item_timing"
  ],
  noCallReasons: [
    "one_game_only",
    "matchup_sample_too_small",
    "patch_context_mismatch",
    "lane_opponent_uncertain",
    "role_context_uncertain",
    "stronger_owner_concept"
  ],
  forbiddenClaims: [
    "bad matchup",
    "counterpick diff",
    "draft lost the game",
    "unwinnable matchup",
    "you lost because of draft",
    "this single game proves a matchup problem"
  ],
  trendLabels: ["single_match", "recent_trend", "improvement_check"],
  implementationBoundary: {
    v1: [
      "Use opponent champion-role context as support or tag only.",
      "Use matchup-class context on another owner card only.",
      "No-call or tag-only for single games.",
      "Do not own one-game matchup claims."
    ],
    v1_5: [
      "Allow repeated same-role matchup-class underperformance as trend-level ownership only with enough local sample.",
      "Require patch-aware cohorts and no stronger champion_comfort, lane_stability, or early_economy owner."
    ],
    v2: [
      "Use richer matchup-class registries and comparable local history for matchup trend review.",
      "Use explicit user preference and champion pool context for draft review."
    ],
    deferAvoid: [
      "Do not make one-game bad matchup claims.",
      "Do not use counterpick blame.",
      "Do not say draft lost the game.",
      "Do not claim a matchup is unwinnable.",
      "Do not provide live recommendations."
    ]
  },
  userFacingWordingTemplates: {
    low: "The matchup may be useful context, but one game is not enough to make it the main review.",
    medium:
      "Recent local games suggest this matchup class may be worth tagging as context alongside stronger gameplay evidence.",
    high: "Repeated patch-aware local history supports matchup context as a trend-level review focus, with stronger owners ruled down.",
    no_call:
      "Matchup context exists, but without repeated comparable history it should not become a blame card."
  },
  debugOnlyFields: [
    "raw champion-role refs",
    "matchup-class registry refs",
    "patch cohort traces",
    "sample-size gates",
    "lane pairing traces",
    "confidence internals",
    "suppression traces",
    "contradiction traces",
    "owner-resolution traces"
  ]
} satisfies ConceptDefinition;
