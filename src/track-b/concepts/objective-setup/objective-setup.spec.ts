import type { ConceptDefinition } from "../concept.types";

export const objectiveSetupSpec = {
  conceptId: "objective_setup",
  displayName: "Objective Setup",
  description:
    "Reviews whether pre-objective preparation or readiness was the strongest supported explanation for a lost or weakened objective window. This is contest readiness, not generic macro.",
  ownerGrade: true,
  requiresTimeline: true,
  includes: [
    "Pre-objective death within a supported setup window.",
    "Objective lost after a player death when the timing link is clear.",
    "Objective given with no meaningful trade when contestability is sufficiently resolved.",
    "Cautious presence or absence support only when event and frame evidence are clean.",
    "Recent trend framing when repeated objective setup evidence exists."
  ],
  excludes: [
    "HP or mana readiness from public Riot match or timeline data.",
    "Exact pathing quality.",
    "Exact lane release or priority quality.",
    "Team communication blame.",
    "Ally duty claims.",
    "Always-contest claims.",
    "Bad fight after otherwise adequate setup."
  ],
  ownerRule:
    "objective_setup owns only when pre-objective preparation or readiness is more strongly supported than reasonable give, meaningful trade, fight execution after setup, or general death punishability.",
  deferTo: [
    "objective_trade",
    "death_timing",
    "vision_fog",
    "side_rotation",
    "fight_selection",
    "reset_tempo",
    "early_economy"
  ],
  secondaryTagCandidates: [
    "death_timing",
    "vision_fog",
    "side_rotation",
    "objective_trade",
    "reset_tempo",
    "early_economy",
    "fight_selection"
  ],
  requiredEvidenceAtoms: ["objective_timestamp", "objective_type", "timeline_quality_flag"],
  supportingEvidenceAtoms: [
    "death_timestamp",
    "objective_result",
    "objective_contestability",
    "objective_participation",
    "trade_value",
    "checkpoint_gold_10",
    "checkpoint_gold_15",
    "position_snapshot_quality"
  ],
  weakeningEvidenceAtoms: ["trade_value", "fight_joinability", "side_assignment"],
  derivedEpisodeTypes: [
    "pre_objective_death",
    "objective_lost_after_death",
    "objective_given_no_trade",
    "objective_traded_with_value"
  ],
  relationTemplateIds: [
    "pre_objective_death_to_missed_setup",
    "missed_setup_to_objective_disadvantage",
    "objective_trade_suppresses_setup_blame",
    "checkpoint_deficit_to_delayed_item_timing"
  ],
  noCallReasons: [
    "stronger_owner_concept",
    "contestability_unknown",
    "objective_link_too_weak",
    "trade_value_uncertain",
    "timeline_quality_low",
    "role_context_uncertain"
  ],
  forbiddenClaims: [
    "bad macro",
    "you threw",
    "you lost because",
    "bad map awareness",
    "you should always contest",
    "your death caused the objective loss",
    "team communication blame",
    "HP/mana claims from public data"
  ],
  trendLabels: ["single_match", "recent_trend", "improvement_check"],
  implementationBoundary: {
    v1: [
      "Own pre_objective_death only when objective timing and death timing are cleanly linked.",
      "Own objective_lost_after_death when the loss follows the death inside the supported window.",
      "Guard objective_given_no_trade behind contestability and trade-value checks.",
      "Treat objective_traded_with_value as suppression or handoff to objective_trade, not a normal positive owner case.",
      "Allow single_match and recent_trend framing.",
      "Use presence and absence only as cautious support when evidence is clean."
    ],
    v1_5: [
      "Improve contestability classification.",
      "Add side-lane absence suppression and comparable-game weighting."
    ],
    v2: [
      "Use replay, manual, or live-client context for pathing, comms, HP, mana, lane release, and readiness detail."
    ],
    deferAvoid: [
      "Do not use HP/mana readiness from public data.",
      "Do not claim exact pathing quality.",
      "Do not claim exact lane release or priority quality.",
      "Do not blame team communication or ally duty.",
      "Do not say the player should always contest."
    ]
  },
  userFacingWordingTemplates: {
    low: "There may have been an objective setup issue, but the timeline evidence is not strong enough to surface it as the main review.",
    medium:
      "The timeline shows an objective window where setup may have been weakened before the objective was taken.",
    high: "Repeated objective windows show supported setup problems, with clean objective links and limited stronger explanations.",
    no_call:
      "The objective was lost or given, but current evidence cannot separate setup from trade, fight outcome, or contestability."
  },
  debugOnlyFields: [
    "raw event ids",
    "raw timeline payloads",
    "heuristic window thresholds",
    "contestability raw score",
    "suppression reason codes",
    "confidence math internals",
    "owner resolution traces",
    "unresolved conflicts"
  ]
} satisfies ConceptDefinition;
