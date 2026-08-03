import type { ConceptDefinition } from "../concept.types";

export const deathTimingSpec = {
  conceptId: "death_timing",
  displayName: "Death Timing",
  description:
    "Reviews deaths that are strategically costly because of their timing, place, and visible map consequence. This is not raw death count and not generic die-less coaching.",
  ownerGrade: true,
  requiresTimeline: true,
  includes: [
    "Pre-objective deaths when objective_setup is not the stronger owner.",
    "Isolated side punish deaths with a visible map consequence and no clean trade.",
    "Late-game punish deaths that create a measurable map window.",
    "Repeated phase or region death context when local history supports a trend.",
    "Death-with-no-trade support for single-match and improvement-check review."
  ],
  excludes: [
    "Raw death count by itself.",
    "Hard positioning blame without replay or video evidence.",
    "Fight execution blame inside clustered teamfights.",
    "Inferred shutdown ownership without explicit shutdown evidence.",
    "Exact wave-state blame from public match and timeline data."
  ],
  ownerRule:
    "death_timing owns only when the costly timing of the death is the strongest supported explanation and stronger owners such as objective_setup or shutdown_handling do not better explain the episode.",
  deferTo: [
    "objective_setup",
    "shutdown_handling",
    "side_rotation",
    "vision_fog",
    "fight_selection",
    "play_behind",
    "lead_conversion"
  ],
  secondaryTagCandidates: [
    "objective_setup",
    "side_rotation",
    "vision_fog",
    "lead_conversion",
    "play_behind",
    "fight_selection"
  ],
  requiredEvidenceAtoms: ["death_timestamp", "death_phase", "timeline_quality_flag"],
  supportingEvidenceAtoms: [
    "death_region",
    "objective_timestamp",
    "objective_result",
    "trade_value",
    "side_assignment",
    "player_relative_state",
    "team_relative_state"
  ],
  weakeningEvidenceAtoms: ["trade_value", "fight_joinability", "shutdown_explicit_link"],
  derivedEpisodeTypes: [
    "pre_objective_death",
    "death_with_no_trade",
    "death_with_favourable_trade",
    "side_absent_no_trade"
  ],
  relationTemplateIds: [
    "death_timing_to_map_punish_window",
    "pre_objective_death_to_missed_setup",
    "side_absence_to_objective_loss_without_trade",
    "explicit_shutdown_link_to_map_consequence"
  ],
  noCallReasons: [
    "stronger_owner_concept",
    "timeline_quality_low",
    "sample_too_small",
    "role_context_uncertain",
    "bounty_signal_ambiguous",
    "fight_joinability_unknown"
  ],
  forbiddenClaims: [
    "die less",
    "stop inting",
    "you inted",
    "you threw",
    "bad positioning",
    "bad map awareness",
    "this death caused the loss",
    "you lost because"
  ],
  trendLabels: ["single_match", "recent_trend", "improvement_check"],
  implementationBoundary: {
    v1: [
      "Detect pre-objective death as a base death-timing episode when objective_setup is not stronger.",
      "Support isolated side punish death review when side assignment and consequence are visible.",
      "Support late-game punish death with visible objective, tower, inhibitor, or base consequence.",
      "Support death-with-no-trade as evidence and trend context.",
      "Support improvement checks after a prior surfaced death-timing focus."
    ],
    v1_5: [
      "Compare repeated phase or region punish deaths across local imported history.",
      "Use team-shape context to decide whether one death exposed a larger map window."
    ],
    v2: [
      "Use replay or video evidence for positioning, spacing, and fight execution review.",
      "Model reset and wave-state links only when better source data exists."
    ],
    deferAvoid: [
      "Do not make hard positioning claims in V1.",
      "Do not infer shutdown ownership without explicit shutdown linkage.",
      "Do not assign exact wave-state blame.",
      "Do not call clustered teamfight deaths clear individual mistakes without replay support."
    ]
  },
  userFacingWordingTemplates: {
    low: "One death happened in a window that may be worth reviewing, but the available data is not strong enough to call it a pattern.",
    medium:
      "The timeline shows a death in a map window where the timing likely reduced available options afterward.",
    high: "Recent evidence repeatedly shows costly death timing in comparable map windows, with clear consequences and few stronger explanations.",
    no_call:
      "The death is visible, but the current evidence does not support a death-timing coaching claim."
  },
  debugOnlyFields: [
    "raw event ids",
    "raw payload references",
    "confidence internals",
    "anomaly flags",
    "suppression traces",
    "cohort selection traces",
    "contradiction lists",
    "owner resolution traces"
  ]
} satisfies ConceptDefinition;
