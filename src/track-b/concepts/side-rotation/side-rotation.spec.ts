import type { ConceptDefinition } from "../concept.types";

export const sideRotationSpec = {
  conceptId: "side_rotation",
  displayName: "Side Rotation",
  description:
    "Reviews post-lane side assignment and collapse timing when clear side absence causes a meaningful missed objective, structure, or fight window without a meaningful trade.",
  ownerGrade: true,
  requiresTimeline: true,
  includes: [
    "Clear side absence from meaningful objective or structure-linked map windows.",
    "No meaningful objective, tower, or inhibitor return in the same window.",
    "Decent position quality and side assignment confidence.",
    "Meaningful-event link that is stronger than generic fight attendance.",
    "Positive suppression through legitimate side trade when return value is clear."
  ],
  excludes: [
    "Plate-only trade as meaningful V1 return value.",
    "Generic split-push blame.",
    "Exact duty assumptions.",
    "Exact teleport-based joinability claims.",
    "Generic side death ownership when side assignment is weak.",
    "Objective impossibility ignored.",
    "You should have grouped claims."
  ],
  ownerRule:
    "side_rotation owns only when side assignment clearly explains the missed contest or late collapse and objective_trade, objective_setup, fight_selection, death_timing, or play_behind are not stronger owners.",
  deferTo: ["objective_trade", "objective_setup", "fight_selection", "death_timing", "play_behind"],
  secondaryTagCandidates: [
    "objective_setup",
    "objective_trade",
    "fight_selection",
    "death_timing",
    "play_behind"
  ],
  requiredEvidenceAtoms: ["side_assignment", "position_snapshot_quality", "timeline_quality_flag"],
  supportingEvidenceAtoms: [
    "objective_timestamp",
    "objective_type",
    "objective_result",
    "objective_contestability",
    "trade_value",
    "fight_joinability",
    "player_relative_state",
    "team_relative_state"
  ],
  weakeningEvidenceAtoms: ["trade_value", "objective_contestability", "fight_joinability"],
  derivedEpisodeTypes: [
    "side_absent_no_trade",
    "late_rotation_to_fight",
    "objective_fight_absence",
    "objective_traded_with_value",
    "play_behind_state"
  ],
  relationTemplateIds: [
    "side_absence_to_objective_loss_without_trade",
    "objective_trade_suppresses_setup_blame",
    "absence_from_joinable_objective_fight_to_fight_selection",
    "behind_state_to_lower_risk_tolerance"
  ],
  noCallReasons: [
    "side_assignment_uncertain",
    "cross_map_trade_uncertain",
    "fight_joinability_unknown",
    "objective_link_too_weak",
    "weakside_or_tradeoff_possible",
    "stronger_owner_concept"
  ],
  forbiddenClaims: [
    "you should have grouped",
    "split pushing was wrong",
    "you abandoned your team",
    "bad macro",
    "you threw",
    "you should always group",
    "play safer"
  ],
  trendLabels: ["single_match", "recent_trend", "improvement_check"],
  implementationBoundary: {
    v1: [
      "Require clear side absence from a meaningful objective or structure-linked window.",
      "Require no meaningful objective, tower, or inhibitor return.",
      "Require decent position quality and side assignment confidence, but do not treat every medium-quality case as confident.",
      "Require a meaningful-event link stronger than generic fight attendance.",
      "Use legitimate side trade as suppression when return value is clear."
    ],
    v1_5: [
      "Improve side assignment confidence and cross-map trade comparison.",
      "Improve handoff with fight_selection, objective_setup, and play_behind."
    ],
    v2: [
      "Use replay, teleport state, role duty, and richer map-state context for exact assignment review."
    ],
    deferAvoid: [
      "Do not count plate-only trades as meaningful V1 value.",
      "Do not make generic split-push blame.",
      "Do not make exact duty assumptions.",
      "Do not make exact teleport-based joinability claims.",
      "Do not own generic side deaths when side assignment is weak.",
      "Do not ignore objective impossibility."
    ]
  },
  userFacingWordingTemplates: {
    low: "Side assignment may be relevant, but position quality or trade value is too uncertain for a main claim.",
    medium:
      "The map state suggests side assignment or collapse timing may have affected a meaningful objective or structure window.",
    high: "Clear side assignment, missed-window evidence, and no meaningful trade support side rotation as the review focus.",
    no_call:
      "A side-lane position is visible, but assignment, trade value, or contestability is too uncertain to call it side rotation."
  },
  debugOnlyFields: [
    "raw position frames",
    "side assignment trace",
    "position quality flags",
    "trade-value trace",
    "objective contestability trace",
    "confidence internals",
    "suppression traces",
    "contradiction traces",
    "owner-resolution traces"
  ]
} satisfies ConceptDefinition;
