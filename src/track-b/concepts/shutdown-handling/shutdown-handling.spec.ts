import type { ConceptDefinition } from "../concept.types";

export const shutdownHandlingSpec = {
  conceptId: "shutdown_handling",
  displayName: "Shutdown Handling",
  description:
    "Reviews explicit shutdown bounty transfer or harvest only when a specific kill event has shutdownBounty > 0, or a trusted normalized equivalent with provenance. It is not inferred lead-throw logic.",
  ownerGrade: true,
  requiresTimeline: true,
  includes: [
    "Explicit shutdown death with clear map consequence.",
    "Explicit positive shutdown harvest or conversion when event linkage and return value are both clean.",
    "Suppression of low-consequence shutdown deaths.",
    "Recent-trend support only for repeated explicit shutdown episodes.",
    "No-call when only aggregate, legacy, UI, or text-inferred fields exist."
  ],
  excludes: [
    "Clearly inferred shutdown without explicit event linkage.",
    "bountyLevel ownership.",
    "Aggregate bountyGold ownership.",
    "Raw bounty, raw goldGain, or participant bounty fields as ownership evidence.",
    "Ambiguous teamfight cluster ownership.",
    "Generic lead-throw logic.",
    "Blame framing around throwing or causing the loss."
  ],
  ownerRule:
    "shutdown_handling may own only when the app can point to a specific Riot timeline kill event with shutdownBounty > 0, or a trusted normalized equivalent, and clear map consequence or repeated explicit comparable history is present.",
  deferTo: ["objective_setup", "lead_conversion", "play_behind", "death_timing", "objective_trade"],
  secondaryTagCandidates: [
    "death_timing",
    "lead_conversion",
    "objective_setup",
    "play_behind",
    "objective_trade"
  ],
  requiredEvidenceAtoms: ["shutdown_explicit_link", "shutdown_bounty_gold", "timeline_quality_flag"],
  supportingEvidenceAtoms: [
    "death_timestamp",
    "trade_value",
    "objective_timestamp",
    "objective_result",
    "player_relative_state",
    "team_relative_state"
  ],
  weakeningEvidenceAtoms: ["trade_value", "death_cluster_context", "objective_contestability"],
  derivedEpisodeTypes: [
    "shutdown_death",
    "bounty_harvest",
    "death_with_favourable_trade",
    "objective_traded_with_value"
  ],
  relationTemplateIds: [
    "explicit_shutdown_link_to_map_consequence",
    "lead_state_to_shutdown_risk",
    "objective_trade_suppresses_setup_blame",
    "death_timing_to_map_punish_window"
  ],
  noCallReasons: [
    "bounty_signal_ambiguous",
    "objective_link_too_weak",
    "trade_value_uncertain",
    "stronger_owner_concept",
    "timeline_quality_low",
    "sample_too_small"
  ],
  forbiddenClaims: [
    "you threw",
    "this caused the loss",
    "this lost the game",
    "you wasted your bounty",
    "you inted",
    "bad positioning",
    "that was definitely a shutdown when evidence is inferred"
  ],
  trendLabels: ["single_match", "recent_trend", "improvement_check"],
  implementationBoundary: {
    v1: [
      "Require explicit shutdown linkage from Riot timeline CHAMPION_KILL with shutdownBounty > 0, or a trusted normalized equivalent with provenance.",
      "Require clear map consequence or repeated explicit comparable history as the second ownership gate.",
      "Support explicit shutdown death with clear map consequence.",
      "Support explicit positive shutdown harvest or conversion only when event linkage and return value are clean.",
      "Suppress low-consequence shutdown deaths.",
      "Use recent_trend only for repeated explicit shutdown episodes.",
      "No-call when only aggregate, legacy, raw bounty, goldGain, bountyLevel, participant bounty, UI, or text-inferred fields exist.",
      "Suppress when favourable trade is supported."
    ],
    v1_5: [
      "Improve positive shutdown conversion classification.",
      "Use comparable local history to upgrade confidence without creating ownership from weak current evidence."
    ],
    v2: [
      "Use richer map-state and fight context to separate shutdown handling from lead conversion and play behind."
    ],
    deferAvoid: [
      "Do not infer shutdown ownership without explicit event linkage.",
      "Do not own from bountyLevel.",
      "Do not own from aggregate bountyGold.",
      "Do not own from ambiguous teamfight clusters.",
      "Do not use generic lead-throw logic.",
      "Do not use throw or causality framing."
    ]
  },
  userFacingWordingTemplates: {
    low: "A shutdown-related event may be present, but the linkage or consequence is not strong enough to own the review.",
    medium:
      "The timeline shows an explicit shutdown event with enough follow-up context to review how that window was handled.",
    high: "Explicit shutdown linkage and clean consequence evidence strongly support shutdown handling as the review focus.",
    no_call:
      "Bounty information exists, but without a specific shutdownBounty event and consequence it should not become a shutdown claim."
  },
  debugOnlyFields: [
    "raw kill event id",
    "raw shutdownBounty payload ref",
    "normalized provenance trace",
    "map consequence trace",
    "favourable trade trace",
    "confidence internals",
    "anomaly flags",
    "suppression traces",
    "contradiction traces",
    "owner-resolution traces"
  ]
} satisfies ConceptDefinition;
