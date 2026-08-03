import type { ConceptDefinition } from "../concept.types";

export const playBehindSpec = {
  conceptId: "play_behind",
  displayName: "Play Behind",
  description:
    "Reviews what happens after a confirmed behind state. It evaluates behind-state management, not the cause of the initial deficit.",
  ownerGrade: true,
  requiresTimeline: true,
  includes: [
    "Confirmed behind-state windows.",
    "Reduced punish deaths after the deficit as positive behind-state management.",
    "Meaningful trades while behind.",
    "Continued bleed after deficit when stronger causes do not own.",
    "Later checkpoint improvement or stabilization.",
    "Single-match and recent-trend framing.",
    "Improvement check support after a prior behind-state focus."
  ],
  excludes: [
    "Cause attribution for how the player fell behind in the first place.",
    "Mental-state interpretation.",
    "Exact correct map assignment.",
    "Moralized deficit language.",
    "Claims that the player does not know how to play from behind."
  ],
  ownerRule:
    "play_behind owns only after a confirmed behind state and only when the review is about the choices or outcomes after that state, not the initial cause of the deficit.",
  deferTo: [
    "objective_trade",
    "death_timing",
    "objective_setup",
    "early_economy",
    "lane_stability",
    "lead_conversion",
    "shutdown_handling"
  ],
  secondaryTagCandidates: [
    "objective_trade",
    "death_timing",
    "objective_setup",
    "early_economy",
    "lane_stability",
    "lead_conversion",
    "shutdown_handling"
  ],
  requiredEvidenceAtoms: ["player_relative_state", "team_relative_state"],
  supportingEvidenceAtoms: [
    "death_timestamp",
    "objective_timestamp",
    "objective_result",
    "trade_value",
    "checkpoint_gold_10",
    "checkpoint_gold_15",
    "checkpoint_cs_10",
    "checkpoint_cs_15"
  ],
  weakeningEvidenceAtoms: ["trade_value", "death_timestamp", "objective_contestability"],
  derivedEpisodeTypes: [
    "play_behind_state",
    "behind_state_forced_fight",
    "objective_traded_with_value",
    "economy_deficit_persisted"
  ],
  relationTemplateIds: [
    "behind_state_to_lower_risk_tolerance",
    "objective_trade_suppresses_setup_blame",
    "economy_deficit_to_lower_objective_readiness",
    "death_timing_to_map_punish_window"
  ],
  noCallReasons: [
    "sample_too_small",
    "timeline_quality_low",
    "patch_context_mismatch",
    "role_context_uncertain",
    "stronger_owner_concept",
    "trade_value_uncertain"
  ],
  forbiddenClaims: [
    "you do not know how to play from behind",
    "play safer",
    "you threw",
    "you lost because",
    "bad macro",
    "mental-state claims",
    "you should always group"
  ],
  trendLabels: ["single_match", "recent_trend", "improvement_check", "stubborn_issue"],
  implementationBoundary: {
    v1: [
      "Start only after a confirmed behind-state window.",
      "Evaluate fewer punish deaths after deficit as positive stabilization.",
      "Evaluate meaningful trade while behind.",
      "Evaluate continued bleed after deficit when no stronger cause owns.",
      "Evaluate later checkpoint improvement or stabilization.",
      "Support single_match and recent_trend framing.",
      "Support improvement checks after a prior play-behind focus."
    ],
    v1_5: [
      "Use team-shape context to distinguish isolated player deficit from team-wide deficit.",
      "Separate acceptable gives from forced low-probability contests while behind."
    ],
    v2: [
      "Use replay or richer map-state context for exact assignment and pressure choices."
    ],
    deferAvoid: [
      "Do not attribute the initial cause of the deficit.",
      "Do not infer mental state.",
      "Do not claim exact correct map assignment.",
      "Do not moralize deficit states."
    ]
  },
  userFacingWordingTemplates: {
    low: "The game entered a behind state, but the evidence is not strong enough to judge the response.",
    medium:
      "After the confirmed deficit, the next windows show behavior worth reviewing for stabilization or continued bleed.",
    high: "Recent behind-state windows show consistent evidence about how the game was stabilized or continued to bleed.",
    no_call:
      "The player or team was behind, but the current evidence does not support a play-behind coaching claim."
  },
  debugOnlyFields: [
    "raw state snapshots",
    "team-shape context trace",
    "relative state thresholds",
    "confidence internals",
    "anomaly flags",
    "suppression traces",
    "contradiction lists",
    "owner resolution traces"
  ]
} satisfies ConceptDefinition;
