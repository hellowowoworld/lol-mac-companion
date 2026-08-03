import type { ConceptDefinition } from "../concept.types";

export const leadConversionSpec = {
  conceptId: "lead_conversion",
  displayName: "Lead Conversion",
  description:
    "Reviews multi-window ahead-state management after a confirmed player or team lead. It is not one isolated swing, one shutdown, one setup failure, or a disguised you-threw concept.",
  ownerGrade: true,
  requiresTimeline: true,
  includes: [
    "Confirmed ahead-state context using player-relative and team-relative state.",
    "At least two aligned conversion-cost episodes in the same match or repeated comparable history.",
    "Objective, structure, or no-return losses while ahead when player linkage is clear.",
    "Repeated high-cost later windows while ahead.",
    "Positive support for cleaner conversion windows when phrased as evidence rather than praise.",
    "Single-match, recent-trend, and improvement-check framing when the evidence is multi-window."
  ],
  excludes: [
    "One isolated swing as default ownership.",
    "One isolated shutdown event as default ownership.",
    "One isolated setup failure as default ownership.",
    "Generic you cannot close claims.",
    "You threw framing.",
    "Direct teammate blame.",
    "Team-context-only negative cards without player-linked component unless clearly labeled as team-context insight.",
    "Bad things happened while ahead as a catch-all."
  ],
  ownerRule:
    "lead_conversion owns only when confirmed ahead-state context has multi-window or repeated aligned conversion-cost evidence, player linkage is clear for negative cards, and stronger single-event owners are not better explanations.",
  deferTo: ["shutdown_handling", "objective_setup", "death_timing", "objective_trade", "play_behind"],
  secondaryTagCandidates: [
    "shutdown_handling",
    "death_timing",
    "objective_setup",
    "objective_trade",
    "play_behind"
  ],
  requiredEvidenceAtoms: ["player_relative_state", "team_relative_state", "timeline_quality_flag"],
  supportingEvidenceAtoms: [
    "objective_timestamp",
    "objective_result",
    "objective_contestability",
    "trade_value",
    "death_timestamp",
    "shutdown_explicit_link",
    "shutdown_bounty_gold",
    "checkpoint_gold_15",
    "position_snapshot_quality"
  ],
  weakeningEvidenceAtoms: ["shutdown_explicit_link", "trade_value", "death_timestamp", "objective_contestability"],
  derivedEpisodeTypes: [
    "objective_lost_after_death",
    "death_with_no_trade",
    "objective_given_no_trade",
    "shutdown_death",
    "objective_traded_with_value",
    "play_behind_state"
  ],
  relationTemplateIds: [
    "lead_state_to_shutdown_risk",
    "explicit_shutdown_link_to_map_consequence",
    "objective_trade_suppresses_setup_blame",
    "missed_setup_to_objective_disadvantage",
    "death_timing_to_map_punish_window",
    "behind_state_to_lower_risk_tolerance"
  ],
  noCallReasons: [
    "player_link_missing_for_negative_card",
    "shutdown_link_required",
    "sample_too_small",
    "trade_value_uncertain",
    "objective_link_too_weak",
    "stronger_owner_concept",
    "no_clear_map_consequence"
  ],
  forbiddenClaims: [
    "you threw",
    "you cannot close",
    "you can't close",
    "you lost because",
    "bad macro",
    "direct teammate blame",
    "this single swing proves a lead problem"
  ],
  trendLabels: ["single_match", "recent_trend", "improvement_check", "connected_issue"],
  implementationBoundary: {
    v1: [
      "Require confirmed ahead-state context.",
      "Require at least two aligned conversion-cost episodes in the same match or repeated comparable history.",
      "Support objective, structure, or no-return losses while ahead only when player linkage is clear.",
      "Support repeated high-cost later windows while ahead.",
      "Support positive cleaner-conversion windows with cautious evidence-first wording.",
      "Support single_match, recent_trend, and improvement_check only when evidence is multi-window."
    ],
    v1_5: [
      "Use team-shape context to distinguish player-ahead/team-behind from team-wide lead conversion.",
      "Improve player-linked negative card checks and comparable-history grouping."
    ],
    v2: [
      "Use richer map-state and replay context for exact conversion decisions and teammate-shape interpretation."
    ],
    deferAvoid: [
      "Do not own one isolated swing by default.",
      "Do not own one isolated shutdown event by default.",
      "Do not own one isolated setup failure by default.",
      "Do not use generic cannot-close framing.",
      "Do not use you-threw framing.",
      "Do not blame teammates.",
      "Do not create team-context-only negative cards without player-linked evidence."
    ]
  },
  userFacingWordingTemplates: {
    low: "Lead conversion may be relevant, but the evidence is not yet multi-window or player-linked enough to own the review.",
    medium:
      "After a confirmed lead, multiple later windows show conversion costs worth reviewing without reducing it to one event.",
    high: "Repeated aligned ahead-state windows support lead conversion as the main review focus, with stronger single-event owners ruled down.",
    no_call:
      "A lead existed, but one isolated event or team-only context is not enough for a lead conversion claim."
  },
  debugOnlyFields: [
    "raw state snapshots",
    "team-shape context traces",
    "player-linkage trace",
    "multi-window grouping trace",
    "shutdown handoff trace",
    "objective trade suppression trace",
    "confidence internals",
    "anomaly flags",
    "contradiction traces",
    "owner-resolution traces"
  ]
} satisfies ConceptDefinition;
