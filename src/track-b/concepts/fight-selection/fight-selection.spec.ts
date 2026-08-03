import type { ConceptDefinition } from "../concept.types";

export const fightSelectionSpec = {
  conceptId: "fight_selection",
  displayName: "Fight Selection",
  description:
    "Reviews meaningful-fight attendance and commitment when a fight mattered, was plausibly joinable, and the player was absent or materially late. It is not low KP, execution, target selection, or positioning.",
  ownerGrade: true,
  requiresTimeline: true,
  includes: [
    "Objective fights where fight importance and joinability are clear.",
    "Obvious structure-defense or structure-siege fights.",
    "Clear absence or obvious lateness from a meaningful joinable fight.",
    "No legitimate side-trade explanation.",
    "Single-match and recent-trend framing when objective or structure fight evidence is clean."
  ],
  excludes: [
    "Generic skirmish bad fight choice.",
    "Low kill participation ownership.",
    "Target-selection blame.",
    "Mechanical execution blame.",
    "Positioning blame without replay.",
    "Champion-duty assumptions.",
    "You should always join claims."
  ],
  ownerRule:
    "fight_selection owns only when the fight was meaningful and joinable, the player was absent or materially late, and side_assignment, objective_setup, death_timing, trade, and replay-required execution explanations are weaker.",
  deferTo: ["side_rotation", "objective_setup", "death_timing", "teamfight_positioning"],
  secondaryTagCandidates: ["side_rotation", "objective_setup", "death_timing", "teamfight_positioning"],
  requiredEvidenceAtoms: ["fight_joinability", "fight_participation", "timeline_quality_flag"],
  supportingEvidenceAtoms: [
    "objective_timestamp",
    "objective_type",
    "objective_result",
    "side_assignment",
    "trade_value",
    "death_timestamp",
    "position_snapshot_quality"
  ],
  weakeningEvidenceAtoms: ["side_assignment", "trade_value", "death_cluster_context"],
  derivedEpisodeTypes: [
    "objective_fight_absence",
    "late_rotation_to_fight",
    "side_absent_no_trade",
    "death_with_no_trade"
  ],
  relationTemplateIds: [
    "absence_from_joinable_objective_fight_to_fight_selection",
    "side_absence_to_objective_loss_without_trade",
    "missed_setup_to_objective_disadvantage",
    "death_timing_to_map_punish_window"
  ],
  noCallReasons: [
    "fight_joinability_unknown",
    "low_kp_only",
    "teamfight_positioning_requires_replay",
    "side_assignment_uncertain",
    "stronger_owner_concept",
    "objective_link_too_weak"
  ],
  forbiddenClaims: [
    "low KP means bad teamfighting",
    "bad teamfighting",
    "you mispositioned",
    "you took the wrong target",
    "you should always join",
    "bad macro",
    "you threw"
  ],
  trendLabels: ["single_match", "recent_trend", "improvement_check"],
  implementationBoundary: {
    v1: [
      "Use objective fights and obvious structure-defense or structure-siege fights only.",
      "Require clear absence or obvious lateness.",
      "Require clear joinability.",
      "Require no legitimate side-trade explanation.",
      "Support single_match and recent_trend only with objective or structure-linked fight evidence."
    ],
    v1_5: [
      "Improve joinability and lateness classification.",
      "Improve handoff with side_rotation, objective_setup, and death_timing."
    ],
    v2: [
      "Use replay or richer context for target selection, execution, positioning, champion duty, and generic skirmish evaluation."
    ],
    deferAvoid: [
      "Do not own generic skirmish bad fight choice in V1.",
      "Do not own from low KP alone.",
      "Do not make target-selection blame.",
      "Do not make mechanical execution blame.",
      "Do not make positioning claims without replay.",
      "Do not make champion-duty assumptions.",
      "Do not say the player should always join."
    ]
  },
  userFacingWordingTemplates: {
    low: "Fight selection may be relevant, but fight importance or joinability is not clear enough to own the review.",
    medium:
      "The timeline suggests a meaningful joinable fight where absence or lateness is worth reviewing.",
    high: "Clear objective or structure fight evidence supports fight selection as the main review focus.",
    no_call:
      "A fight occurred, but joinability, side trade, or execution context is too uncertain for a fight selection claim."
  },
  debugOnlyFields: [
    "raw fight event ids",
    "fight clustering trace",
    "joinability trace",
    "position quality flags",
    "side assignment trace",
    "trade-value trace",
    "confidence internals",
    "suppression traces",
    "contradiction traces",
    "owner-resolution traces"
  ]
} satisfies ConceptDefinition;
