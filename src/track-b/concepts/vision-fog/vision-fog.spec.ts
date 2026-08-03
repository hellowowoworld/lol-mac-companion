import type { ConceptDefinition } from "../concept.types";

export const visionFogSpec = {
  conceptId: "vision_fog",
  displayName: "Vision And Fog",
  description:
    "Reviews low-information exposure in specific regions and timing windows. It starts from death or recurrence evidence, not raw vision score, ward count, or generic map-awareness claims.",
  ownerGrade: true,
  requiresTimeline: true,
  includes: [
    "River death episodes when region and timing are reliable.",
    "Objective-approach death episodes when objective_setup is not the stronger chain.",
    "Enemy-jungle-entry death episodes when jungle_pressure is not explicitly stronger.",
    "Repeated fog-region punish patterns across local history.",
    "Support-only ward corroboration when ward data is anomaly-free."
  ],
  excludes: [
    "Vision-score-only ownership.",
    "Ward-total-only ownership.",
    "Generic ward more advice.",
    "Non-death low-vision approach ownership in V1.",
    "Facecheck claims without replay or direct evidence.",
    "Generic map-awareness claims.",
    "Dense clustered teamfight execution cases."
  ],
  ownerRule:
    "vision_fog owns only when region-specific low-information exposure is the most specific supported explanation and stronger objective_setup, jungle_pressure, side_rotation, or teamfight concepts do not own.",
  deferTo: [
    "objective_setup",
    "death_timing",
    "jungle_pressure",
    "side_rotation",
    "teamfight_positioning"
  ],
  secondaryTagCandidates: ["death_timing", "objective_setup", "jungle_pressure", "side_rotation"],
  requiredEvidenceAtoms: ["death_timestamp", "death_region", "timeline_quality_flag"],
  supportingEvidenceAtoms: [
    "objective_timestamp",
    "objective_contestability",
    "vision_score",
    "ward_totals",
    "ward_event_quality",
    "side_assignment",
    "position_snapshot_quality"
  ],
  weakeningEvidenceAtoms: ["death_cluster_context", "ward_event_quality", "objective_contestability"],
  derivedEpisodeTypes: [
    "river_fog_death",
    "pre_objective_death",
    "death_with_no_trade",
    "jungle_linked_death"
  ],
  relationTemplateIds: [
    "fog_region_death_to_low_information_exposure",
    "pre_objective_death_to_missed_setup",
    "explicit_jungle_link_to_lane_punish",
    "death_timing_to_map_punish_window"
  ],
  noCallReasons: [
    "vision_score_only",
    "death_region_uncertain",
    "ward_data_anomaly",
    "objective_link_too_weak",
    "timeline_quality_low",
    "stronger_owner_concept"
  ],
  forbiddenClaims: [
    "ward more",
    "bad map awareness",
    "you facechecked",
    "bad macro",
    "you threw",
    "you should have known",
    "vision score proves the issue"
  ],
  trendLabels: ["single_match", "recent_trend", "improvement_check"],
  implementationBoundary: {
    v1: [
      "Use death or recurrence based ownership only.",
      "Support river, objective-approach, and enemy-jungle-entry death episodes.",
      "Support repeated fog-region punish patterns across recent local history.",
      "Use objective-approach death only when objective_setup is not clearly stronger.",
      "Use ward and vision data only as support when anomaly-free."
    ],
    v1_5: [
      "Improve region bucketing and objective approach context.",
      "Use local recurrence to distinguish one-off fog deaths from repeated low-information exposure."
    ],
    v2: [
      "Use replay or richer ward event data for non-death vision discipline and facecheck review."
    ],
    deferAvoid: [
      "Do not own from vision score alone.",
      "Do not own from ward totals alone.",
      "Do not own non-death low-vision approach in V1.",
      "Do not make facecheck claims without replay or direct evidence.",
      "Do not make generic map-awareness claims."
    ]
  },
  userFacingWordingTemplates: {
    low: "A low-information region may be worth reviewing, but the region or ward context is not strong enough to own the review.",
    medium:
      "The timeline shows a death in a low-information region where fog exposure is a useful review lens.",
    high: "Repeated low-information region deaths support vision and fog exposure as the main review focus.",
    no_call:
      "Vision and ward stats exist, but without reliable region or death context they should stay support-only."
  },
  debugOnlyFields: [
    "raw event ids",
    "raw position payload refs",
    "region bucket trace",
    "ward anomaly flags",
    "confidence internals",
    "suppression traces",
    "contradiction traces",
    "owner-resolution traces"
  ]
} satisfies ConceptDefinition;
