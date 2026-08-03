import type { ConceptDefinition } from "../concept.types";

export const objectiveTradeSpec = {
  conceptId: "objective_trade",
  displayName: "Objective Trade",
  description:
    "Reviews positive, timely trade value when a major objective is given or lost. It is not the negative mirror of failed setup.",
  ownerGrade: true,
  requiresTimeline: true,
  includes: [
    "Dragon given for Baron when timing and value are clear.",
    "Dragon given for meaningful tower or inhibitor value when timing is clean.",
    "Baron given for meaningful base-side return when evidence is strong enough.",
    "Positive trade support while behind.",
    "Suppression of false blame in side-lane or objective windows."
  ],
  excludes: [
    "Negative owner cards for a bad give or no-return case.",
    "Plate-only trade ownership.",
    "Farm-only trade ownership.",
    "Late unrelated towers counted as trade.",
    "Correct macro claims."
  ],
  ownerRule:
    "objective_trade owns only when a major objective loss or give is paired with clear, timely, meaningful return value. No-return cases route to other concepts or no-call.",
  deferTo: ["objective_setup", "side_rotation", "play_behind", "lead_conversion"],
  secondaryTagCandidates: [
    "objective_setup",
    "side_rotation",
    "play_behind",
    "lead_conversion",
    "shutdown_handling"
  ],
  requiredEvidenceAtoms: ["objective_timestamp", "objective_type", "trade_value"],
  supportingEvidenceAtoms: [
    "objective_result",
    "objective_contestability",
    "side_assignment",
    "team_relative_state",
    "player_relative_state"
  ],
  weakeningEvidenceAtoms: ["objective_contestability", "timeline_quality_flag"],
  derivedEpisodeTypes: ["objective_traded_with_value", "side_absent_no_trade", "play_behind_state"],
  relationTemplateIds: [
    "objective_trade_suppresses_setup_blame",
    "side_absence_to_objective_loss_without_trade",
    "behind_state_to_lower_risk_tolerance",
    "lead_state_to_shutdown_risk"
  ],
  noCallReasons: [
    "trade_value_uncertain",
    "objective_link_too_weak",
    "timeline_quality_low",
    "sample_too_small",
    "stronger_owner_concept"
  ],
  forbiddenClaims: [
    "bad macro",
    "you threw",
    "you lost because",
    "you should always contest",
    "correct macro",
    "this definitely won the trade"
  ],
  trendLabels: ["single_match", "recent_trend", "improvement_check"],
  implementationBoundary: {
    v1: [
      "Positive-trade only: own only when timely meaningful return value is cleanly supported.",
      "Support dragon for Baron.",
      "Support dragon for meaningful tower or inhibitor value.",
      "Support Baron for meaningful base-side return when timing is clean enough.",
      "Support positive trade while behind.",
      "Suppress false objective_setup or side_rotation blame when trade value is clear."
    ],
    v1_5: [
      "Improve trade-value scoring and team-state context.",
      "Separate cross-map trade quality from side assignment uncertainty."
    ],
    v2: [
      "Use replay or richer map-state context for exact trade quality and contestability."
    ],
    deferAvoid: [
      "Do not create negative objective_trade cards for bad gives.",
      "Do not count plate-only trade ownership.",
      "Do not count farm-only trade ownership.",
      "Do not count late unrelated towers as trade.",
      "Do not claim correct macro."
    ]
  },
  userFacingWordingTemplates: {
    low: "There may have been trade value around the objective, but the timing or return value is not clean enough to surface strongly.",
    medium:
      "The timeline suggests the objective give was paired with meaningful return value, so blame-oriented setup claims should be weakened.",
    high: "The objective trade is cleanly supported by timing, value, and repeated or high-quality map evidence.",
    no_call:
      "The objective changed hands, but the trade value is too uncertain to call it a positive objective trade."
  },
  debugOnlyFields: [
    "raw objective event ids",
    "raw trade event references",
    "trade-value scoring internals",
    "timing window thresholds",
    "anomaly flags",
    "suppression traces",
    "contradiction lists",
    "owner resolution traces"
  ]
} satisfies ConceptDefinition;
