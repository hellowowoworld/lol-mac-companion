import type { ConceptDefinition } from "../concept.types";

export const junglePressureSpec = {
  conceptId: "jungle_pressure",
  displayName: "Jungle Pressure",
  description:
    "Reviews explicit enemy jungle-linked punish or pressure in lane and early-map windows. It is not proximity-only pathing, hover inference, or allied-jungle blame.",
  ownerGrade: true,
  requiresTimeline: true,
  includes: [
    "Explicit jungle-linked death during a lane or early-map window with visible consequence.",
    "Repeated explicit jungle-linked punish episodes when each episode remains grounded in event linkage.",
    "Support-only allied cover context when explicitly visible in events.",
    "Single-match and recent-trend framing when explicit event linkage is present.",
    "Lane-state support when jungle linkage explains the first major lane swing."
  ],
  excludes: [
    "Proximity-only pathing ownership.",
    "Probable hover ownership.",
    "Exact gank-timing claims from coarse snapshots.",
    "Generic respect jungle more advice.",
    "Allied-jungle blame without explicit event evidence.",
    "Non-death jungle-pressure-without-event-link owner cases."
  ],
  ownerRule:
    "jungle_pressure owns only when explicit jungle-linked punish evidence is visible and stronger lane_stability, death_timing, vision_fog, or objective_setup explanations do not better own the episode.",
  deferTo: ["lane_stability", "death_timing", "vision_fog", "objective_setup"],
  secondaryTagCandidates: ["lane_stability", "death_timing", "vision_fog", "objective_setup"],
  requiredEvidenceAtoms: ["death_timestamp", "death_phase", "timeline_quality_flag"],
  supportingEvidenceAtoms: [
    "death_region",
    "lane_opponent_pairing",
    "ward_event_quality",
    "ward_totals",
    "position_snapshot_quality",
    "objective_timestamp",
    "trade_value"
  ],
  weakeningEvidenceAtoms: ["death_cluster_context", "ward_event_quality", "trade_value"],
  derivedEpisodeTypes: [
    "jungle_linked_death",
    "lane_checkpoint_deficit",
    "river_fog_death",
    "death_with_no_trade"
  ],
  relationTemplateIds: [
    "explicit_jungle_link_to_lane_punish",
    "lane_checkpoint_gap_to_stability_review",
    "fog_region_death_to_low_information_exposure",
    "death_timing_to_map_punish_window"
  ],
  noCallReasons: [
    "jungle_link_evidence_missing",
    "proximity_only_inference",
    "timeline_quality_low",
    "stronger_owner_concept",
    "death_region_uncertain",
    "teamfight_positioning_requires_replay"
  ],
  forbiddenClaims: [
    "jungle gap",
    "your jungler ruined your lane",
    "respect jungle more",
    "you should have known the gank was coming",
    "the jungler was hovering here",
    "play safer",
    "bad macro"
  ],
  trendLabels: ["single_match", "recent_trend", "improvement_check"],
  implementationBoundary: {
    v1: [
      "Require explicit enemy jungle-linked event evidence for owner-grade jungle_pressure.",
      "Support explicit jungle-linked death during lane or early-map windows with visible consequence.",
      "Support repeated explicit jungle-linked punish only when each episode remains event-linked.",
      "Treat allied cover as support-only when explicitly visible.",
      "Allow single_match and recent_trend framing only with explicit event linkage."
    ],
    v1_5: [
      "Improve repeated explicit jungle-linked punish grouping.",
      "Improve handoff with lane_stability, death_timing, vision_fog, and objective_setup."
    ],
    v2: [
      "Use richer pathing, replay, or live context for hover, route, and timing analysis."
    ],
    deferAvoid: [
      "Do not own from proximity-only pathing.",
      "Do not own from probable hover.",
      "Do not claim exact gank timing from coarse snapshots.",
      "Do not blame allied jungle without explicit event evidence.",
      "Do not own non-death jungle pressure without event linkage."
    ]
  },
  userFacingWordingTemplates: {
    low: "Enemy jungle pressure may be relevant, but the event link is not clean enough to own the review.",
    medium:
      "The timeline shows an explicit jungle-linked punish window that is worth reviewing with lane and vision context.",
    high: "Repeated explicit jungle-linked punish events support jungle pressure as the main review focus.",
    no_call:
      "Jungle proximity or pathing may be suspected, but without explicit event linkage this should stay support-only."
  },
  debugOnlyFields: [
    "raw kill event ids",
    "participant role trace",
    "jungle-link event trace",
    "lane-window trace",
    "ward anomaly flags",
    "confidence internals",
    "suppression traces",
    "contradiction traces",
    "owner-resolution traces"
  ]
} satisfies ConceptDefinition;
