import type { ConceptId } from "../concept.types";

type ConfidenceLevel = "low" | "medium" | "high";
type ShutdownPerspective =
  | "player_paid_shutdown"
  | "player_collected_shutdown"
  | "team_collected_shutdown";
type ShutdownHandlingEpisode =
  | "shutdown_death"
  | "shutdown_death_with_map_loss"
  | "bounty_harvest"
  | "low_consequence_bounty_death"
  | "favourable_trade_contradiction"
  | "failed_shutdown_conversion"
  | "post_lead_throw_window"
  | "stronger_lead_state_modelling"
  | "finer_trade_quality_scoring"
  | "patch_aware_bounty_baselines";
type ShutdownHandlingNoCallReason =
  | "bounty_signal_ambiguous"
  | "aggregate_bounty_only"
  | "no_clear_map_consequence"
  | "favourable_trade_contradiction"
  | "lead_state_unclear"
  | "event_source_known_bug_zone"
  | "teamfight_cluster_ambiguity"
  | "stronger_owner_concept"
  | "no_explicit_shutdown_link"
  | "current_match_lacks_explicit_shutdown_event";
type MapConsequenceType =
  | "objective_loss"
  | "tower_loss"
  | "inhibitor_loss"
  | "baron_loss"
  | "elder_loss"
  | "positive_objective_gain"
  | "positive_tower_gain"
  | "positive_inhibitor_gain"
  | "neutral_or_no_clear_consequence";

type ShutdownHandlingConceptSpec = {
  conceptId: "shutdown_handling";
  displayName: string;
  definition: string;
  includes: string[];
  excludes: string[];
  ownerRule: string;
  surfaceGate: {
    v1OwnerCardMinimumConfidence: ConfidenceLevel;
    lowConfidenceBehavior: string;
    productFacingOwnerCards: string;
  };
  hardOwnershipGate: {
    explicitShutdownLinkRequired: true;
    explicitShutdownLinkDefinition: string;
    consequenceOrRepeatedExplicitHistoryRequired: true;
    favourableTradeSuppresses: true;
    noCallReasonsMustBeClear: true;
    strongerOwnerCanOverride: true;
  };
  negativeOwnershipGate: {
    requiredPerspective: "player_paid_shutdown";
    description: string;
  };
  positiveOwnershipGate: {
    allowedPerspectives: Extract<
      ShutdownPerspective,
      "player_collected_shutdown" | "team_collected_shutdown"
    >[];
    explicitShutdownBountyRequired: true;
    consequenceOrRepeatedExplicitPositiveHistoryRequired: true;
    description: string;
  };
  shutdownPerspectives: ShutdownPerspective[];
  secondaryTagCandidates: ConceptId[];
  strongerOwnerConcepts: ConceptId[];
  suppressionRules: string[];
  ownerHandoffRules: string[];
  requiredEvidenceAtoms: string[];
  supportingEvidenceAtoms: string[];
  weakeningEvidenceAtoms: string[];
  v1PositiveEpisodes: ShutdownHandlingEpisode[];
  v1PositiveConversionEpisodes: ShutdownHandlingEpisode[];
  v1GuardedPositiveEpisodes: ShutdownHandlingEpisode[];
  v1WeakeningEpisodes: ShutdownHandlingEpisode[];
  laterEpisodes: ShutdownHandlingEpisode[];
  v1SupportOnlySignals: string[];
  v1NoCallSignals: string[];
  consequenceTaxonomy: {
    mapConsequenceTypes: MapConsequenceType[];
    explicitlyNotEnoughForV1Consequence: string[];
  };
  repeatedHistoryRule: string;
  leadStateUnclearRule: string;
  teamfightAmbiguityRule: string;
  normalizedShutdownEvidenceSchema: Record<string, string>;
  relationTemplateIds: string[];
  noCallReasons: ShutdownHandlingNoCallReason[];
  userFacingWordingTemplates: Record<ConfidenceLevel, string>;
  debugOnlyFields: string[];
  forbiddenClaims: string[];
  implementationBoundary: {
    v1: string[];
    v1_5: string[];
    v2: string[];
    deferAvoid: string[];
  };
};

export const shutdownHandlingSpec = {
  conceptId: "shutdown_handling",
  displayName: "Shutdown handling",
  definition:
    "shutdown_handling owns only when meaningful bounty exposure, bounty transfer, shutdown capture, or shutdown conversion is the main story. It is not generic costly death and it is not broad lead conversion unless bounty linkage is central.",
  includes: [
    "Player paid shutdown events with explicit shutdown bounty and supported map consequence.",
    "Player or team collected shutdown events with explicit bounty and supported positive conversion.",
    "Repeated explicit comparable shutdown history that strengthens confidence.",
  ],
  excludes: [
    "Generic costly deaths without explicit shutdown linkage.",
    "Broad lead conversion without central bounty evidence.",
    "Aggregate bounty-only or UI/text inferred shutdown guesses.",
    "Clustered teamfights without immediate high-value map consequence.",
  ],
  ownerRule:
    "shutdown_handling owns only when explicit shutdown evidence plus consequence or repeated explicit comparable history makes bounty handling the strongest owner.",
  surfaceGate: {
    v1OwnerCardMinimumConfidence: "medium",
    lowConfidenceBehavior:
      "Keep low-confidence shutdown calls internal until explicit shutdown evidence and consequence are clean.",
    productFacingOwnerCards:
      "V1 surfaced shutdown_handling owner cards require explicit shutdownBounty > 0 and supported consequence or repeated explicit history.",
  },
  hardOwnershipGate: {
    explicitShutdownLinkRequired: true,
    explicitShutdownLinkDefinition:
      "Raw Riot timeline CHAMPION_KILL with shutdownBounty > 0 from the correct perspective, or a trusted normalized equivalent with provenance.",
    consequenceOrRepeatedExplicitHistoryRequired: true,
    favourableTradeSuppresses: true,
    noCallReasonsMustBeClear: true,
    strongerOwnerCanOverride: true,
  },
  negativeOwnershipGate: {
    requiredPerspective: "player_paid_shutdown",
    description:
      "Negative ownership requires the player to be the shutdown victim with explicit shutdownBounty > 0 and a supported consequence.",
  },
  positiveOwnershipGate: {
    allowedPerspectives: ["player_collected_shutdown", "team_collected_shutdown"],
    explicitShutdownBountyRequired: true,
    consequenceOrRepeatedExplicitPositiveHistoryRequired: true,
    description:
      "Positive harvest or conversion requires explicit shutdownBounty > 0 from player/team collected perspective plus clear positive map consequence or repeated explicit positive conversion history.",
  },
  shutdownPerspectives: [
    "player_paid_shutdown",
    "player_collected_shutdown",
    "team_collected_shutdown",
  ],
  secondaryTagCandidates: [
    "death_timing",
    "lead_conversion",
    "play_behind",
    "objective_setup",
  ],
  strongerOwnerConcepts: [
    "objective_setup",
    "lead_conversion",
    "death_timing",
    "play_behind",
  ],
  suppressionRules: [
    "Suppress shutdown_handling when no explicit shutdown link exists.",
    "Suppress shutdown_handling when a favourable trade contradicts the consequence claim.",
    "No-call clustered teamfight ambiguity unless there is an uncontested, immediate, high-value post-death map event.",
    "Treat lead_state_unclear as a confidence penalty or wording blocker, not a universal owner blocker when explicit shutdown plus clear consequence exists.",
  ],
  ownerHandoffRules: [
    "Hand off to objective_setup when objective setup is the stronger supported owner.",
    "Hand off to lead_conversion when the story is broader lead conversion and bounty linkage is secondary.",
    "Hand off to death_timing when the death timing is costly but explicit shutdown linkage is absent.",
    "Hand off to play_behind when the player was stabilizing from behind rather than managing bounty exposure.",
  ],
  requiredEvidenceAtoms: [
    "explicit_shutdown_link",
    "shutdown_bounty_gold",
    "shutdown_perspective",
    "map_consequence_or_repeated_explicit_history",
  ],
  supportingEvidenceAtoms: [
    "raw bounty",
    "raw goldGain",
    "lead_state_pre_death",
    "followup objective/tower loss",
    "local history recurrence",
    "participant.challenges.bountyGold",
  ],
  weakeningEvidenceAtoms: [
    "favourable_trade_detected",
    "no_clear_map_consequence",
    "aggregate_bounty_only",
    "teamfight_cluster_ambiguity",
    "stronger_owner_concept_supported",
  ],
  v1PositiveEpisodes: [
    "shutdown_death",
    "shutdown_death_with_map_loss",
  ],
  v1PositiveConversionEpisodes: ["bounty_harvest"],
  v1GuardedPositiveEpisodes: ["bounty_harvest"],
  v1WeakeningEpisodes: [
    "low_consequence_bounty_death",
    "favourable_trade_contradiction",
  ],
  laterEpisodes: [
    "failed_shutdown_conversion",
    "post_lead_throw_window",
    "stronger_lead_state_modelling",
    "finer_trade_quality_scoring",
    "patch_aware_bounty_baselines",
  ],
  v1SupportOnlySignals: [
    "raw bounty",
    "raw goldGain",
    "lead_state_pre_death",
    "followup objective/tower loss",
    "local history recurrence",
    "participant.challenges.bountyGold",
  ],
  v1NoCallSignals: [
    "participant.bountyLevel / legacy fields",
    "aggregate bounty only",
    "UI/text inference",
    "ambiguous teamfight cluster without immediate high-value map event",
    "explicit event missing shutdownBounty > 0",
  ],
  consequenceTaxonomy: {
    mapConsequenceTypes: [
      "objective_loss",
      "tower_loss",
      "inhibitor_loss",
      "baron_loss",
      "elder_loss",
      "positive_objective_gain",
      "positive_tower_gain",
      "positive_inhibitor_gain",
      "neutral_or_no_clear_consequence",
    ],
    explicitlyNotEnoughForV1Consequence: [
      "small farm swing",
      "plate-only gain",
      "soft tempo guess",
      "speculative reset value",
    ],
  },
  repeatedHistoryRule:
    "The current match must contain an explicit shutdown event before shutdown_handling owns a current-match card. Repeated history can upgrade confidence or trend state, but cannot create ownership from weak current evidence.",
  leadStateUnclearRule:
    "lead_state_unclear should be a confidence penalty or blocker for lead-protection wording, not a universal shutdown owner blocker when explicit shutdown plus clear consequence exist.",
  teamfightAmbiguityRule:
    "If clustered teamfight ambiguity is active and there is no uncontested, immediate, high-value post-death map event, shutdown_handling no-calls. Some later map loss is not enough.",
  normalizedShutdownEvidenceSchema: {
    schema_version: "Version of the normalized shutdown evidence schema.",
    source: "Origin of the evidence, such as Riot timeline or trusted normalized equivalent.",
    trusted_equivalent: "Whether the event is a trusted normalized equivalent with provenance.",
    match_id: "Match identifier.",
    patch: "Game patch if available.",
    subject_participant_id: "Participant the shutdown handling call is about.",
    perspective: "player_paid_shutdown, player_collected_shutdown, or team_collected_shutdown.",
    event_type: "Expected event type, usually CHAMPION_KILL.",
    frame_timestamp_ms: "Timeline event timestamp in milliseconds.",
    killer_participant_id: "Killer participant ID.",
    victim_participant_id: "Victim participant ID.",
    assisting_participant_ids: "Assisting participant IDs.",
    shutdown_bounty_gold: "Explicit shutdown bounty gold from the event.",
    raw_bounty_gold: "Raw bounty field when available.",
    raw_gold_gain: "Raw gold gain field when available.",
    raw_kill_streak_length: "Raw kill streak length when available.",
    position: "Event position if available.",
    explicit_shutdown_link: "Whether shutdownBounty > 0 or trusted equivalent is present.",
    map_consequence_detected: "Whether a clear follow-up map consequence was detected.",
    map_consequence_type: "Consequence taxonomy value.",
    map_consequence_delta_s: "Seconds between shutdown event and consequence.",
    favourable_trade_detected: "Whether a favourable trade suppresses ownership.",
    repeat_explicit_history_count: "Count of comparable explicit shutdown events in local history.",
    blocked_by_no_call: "Whether any no-call code blocks ownership.",
    no_call_codes: "Active shutdown-specific no-call codes.",
    recommended_owner: "Recommended concept owner after competition.",
    secondary_tags: "Secondary concept IDs.",
    reliability: "Evidence reliability rating.",
    raw_payload_present: "Whether raw payload is available for debug review.",
    raw_payload_hash: "Hash of raw payload when stored or inspected.",
  },
  relationTemplateIds: [
    "player_paid_shutdown_to_map_consequence",
    "team_collected_shutdown_to_positive_conversion",
    "favourable_trade_suppresses_shutdown_owner",
    "explicit_shutdown_history_to_trend_confidence",
  ],
  noCallReasons: [
    "bounty_signal_ambiguous",
    "aggregate_bounty_only",
    "no_clear_map_consequence",
    "favourable_trade_contradiction",
    "lead_state_unclear",
    "event_source_known_bug_zone",
    "teamfight_cluster_ambiguity",
    "stronger_owner_concept",
    "no_explicit_shutdown_link",
    "current_match_lacks_explicit_shutdown_event",
  ],
  userFacingWordingTemplates: {
    low:
      "A shutdown handling review may be relevant, but the current bounty evidence is not strong enough to surface.",
    medium:
      "The shutdown event and follow-up consequence may be worth reviewing as a bounty-handling moment.",
    high:
      "Explicit shutdown evidence and follow-up consequence strongly support shutdown handling as the main review point.",
  },
  debugOnlyFields: [
    "raw shutdown event IDs",
    "raw timeline payloads",
    "shutdownBounty raw field",
    "bounty provenance trace",
    "map consequence scores",
    "teamfight cluster scores",
    "favourable trade trace",
    "owner competition scores",
    "confidence math internals",
    "no-call reason codes",
  ],
  forbiddenClaims: [
    "Do not say you threw.",
    "Do not say this lost the game.",
    "Do not say you wasted your bounty.",
    "Do not say you should have played safer.",
    "Do not say this caused the loss.",
    "Do not say you inted.",
    "Do not say bad positioning without replay or video evidence.",
    "Do not say that was definitely a shutdown when evidence is inferred.",
  ],
  implementationBoundary: {
    v1: [
      "Explicit shutdown death with shutdownBounty > 0 and clear map consequence.",
      "Explicit shutdown death with map loss.",
      "Bounty harvest only with explicit shutdownBounty > 0 and clear positive map consequence or repeated explicit positive conversion history.",
      "Support-only raw bounty, raw goldGain, lead state, follow-up map events, local recurrence, and participant.challenges.bountyGold.",
    ],
    v1_5: [
      "Better lead-state modelling for confidence and wording.",
      "Finer trade-quality scoring.",
      "Patch-aware bounty baselines.",
    ],
    v2: [
      "Failed shutdown conversion after positive bounty harvest.",
      "Post-lead throw-window analysis with richer replay or timeline context.",
      "More detailed bounty conversion chains.",
    ],
    deferAvoid: [
      "Do not infer shutdown from aggregate bounty only.",
      "Do not infer shutdown from UI text alone.",
      "Do not create ownership without explicit current-match shutdown event.",
      "Do not use small farm swings, plate-only gains, soft tempo guesses, or speculative reset value as V1 consequence.",
    ],
  },
} satisfies ShutdownHandlingConceptSpec;
