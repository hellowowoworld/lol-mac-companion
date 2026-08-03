import type { ConceptDefinition } from "../concept.types";

export const laneStabilitySpec = {
  conceptId: "lane_stability",
  displayName: "Lane Stability",
  description:
    "Reviews lane-phase relative state against the most likely direct counterpart when opponent pairing is reliable enough. It is not global economy weakness, matchup blame, or jungle blame.",
  ownerGrade: true,
  requiresTimeline: true,
  includes: [
    "Lane checkpoint deficit versus the likely direct counterpart when pairing confidence is strong enough.",
    "First-death lane collapse as support or handoff when death_timing may own the first swing.",
    "Lane deficit persisted across checkpoint windows.",
    "Lane deficit recovered after an early gap.",
    "Single-match and recent-trend framing when pairing quality supports it.",
    "Stricter bot-lane handling because duo-lane pairing ambiguity is higher."
  ],
  excludes: [
    "Hard wave-state blame.",
    "One-game matchup owner logic.",
    "Proximity-only jungle blame.",
    "Owner claims when lane-opponent inference is weak.",
    "Assigned-position reconstruction from unreliable role fields.",
    "Generic global economy weakness without a reliable counterpart."
  ],
  ownerRule:
    "lane_stability owns only when the main supported story is relative lane-state stability against a reliable direct counterpart and stronger first-swing, jungle, matchup, or weakside tradeoff explanations do not own.",
  deferTo: [
    "early_economy",
    "death_timing",
    "jungle_pressure",
    "draft_matchup",
    "objective_setup",
    "play_behind",
    "wave_state"
  ],
  secondaryTagCandidates: [
    "early_economy",
    "death_timing",
    "jungle_pressure",
    "draft_matchup",
    "play_behind"
  ],
  requiredEvidenceAtoms: ["lane_opponent_pairing", "role_context", "timeline_quality_flag"],
  supportingEvidenceAtoms: [
    "checkpoint_cs_10",
    "checkpoint_cs_15",
    "checkpoint_gold_10",
    "checkpoint_gold_15",
    "checkpoint_xp_10",
    "checkpoint_xp_15",
    "checkpoint_level_10",
    "checkpoint_level_15",
    "death_timestamp",
    "champion_context",
    "cohort_context"
  ],
  weakeningEvidenceAtoms: ["trade_value", "side_assignment", "death_cluster_context"],
  derivedEpisodeTypes: [
    "lane_checkpoint_deficit",
    "low_checkpoint_economy",
    "below_personal_baseline",
    "death_with_no_trade"
  ],
  relationTemplateIds: [
    "lane_checkpoint_gap_to_stability_review",
    "checkpoint_deficit_to_delayed_item_timing",
    "explicit_jungle_link_to_lane_punish",
    "death_timing_to_map_punish_window"
  ],
  noCallReasons: [
    "lane_opponent_uncertain",
    "role_context_uncertain",
    "timeline_quality_low",
    "stronger_owner_concept",
    "one_game_only",
    "matchup_sample_too_small"
  ],
  forbiddenClaims: [
    "you lost lane",
    "you got gapped",
    "bad matchup",
    "counterpick diff",
    "jungle gap",
    "bad macro",
    "this single game proves a matchup problem"
  ],
  trendLabels: ["single_match", "recent_trend", "improvement_check"],
  implementationBoundary: {
    v1: [
      "Use lane checkpoint deficit versus likely counterpart only when opponent pairing is reliable.",
      "Use first-death lane collapse as support or handoff to death_timing when that first swing is clearer.",
      "Support lane deficit persisted and lane deficit recovered framing.",
      "Allow single_match and recent_trend only when pairing confidence is strong enough.",
      "Apply stricter bot-lane and duo-lane ambiguity caution than solo-lane pairing."
    ],
    v1_5: [
      "Improve pairing confidence with early position support and lane-swap suppression.",
      "Use comparable local history to separate recurring lane stability from one-match noise."
    ],
    v2: [
      "Use replay or richer event data for assigned-position reconstruction, wave timing, and matchup execution review."
    ],
    deferAvoid: [
      "Do not make hard wave-state claims.",
      "Do not create one-game matchup owner cards.",
      "Do not infer jungle blame from proximity-only evidence.",
      "Do not own when lane-opponent inference is weak.",
      "Do not reconstruct assigned positions from unreliable role fields."
    ]
  },
  userFacingWordingTemplates: {
    low: "Lane stability may be worth reviewing, but counterpart pairing or checkpoint context is still too uncertain.",
    medium:
      "The lane checkpoints against the likely counterpart suggest this lane phase is worth reviewing carefully.",
    high: "Reliable counterpart pairing and repeated checkpoint evidence support lane stability as the main review focus.",
    no_call:
      "Lane data exists, but the opponent pairing or stronger-owner context is too uncertain for a lane stability claim."
  },
  debugOnlyFields: [
    "raw participant role fields",
    "lane pairing trace",
    "bot-lane ambiguity flags",
    "cohort selection traces",
    "confidence internals",
    "anomaly flags",
    "suppression traces",
    "contradiction traces",
    "owner-resolution traces"
  ]
} satisfies ConceptDefinition;
