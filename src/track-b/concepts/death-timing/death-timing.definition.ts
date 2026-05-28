import type { ConceptId } from "../concept.types";

type ConfidenceLevel = "low" | "medium" | "high";
type DeathTimingEpisode =
  | "pre_objective_death_base"
  | "isolated_side_death"
  | "late_game_punish_death"
  | "repeated_phase_region_death"
  | "death_with_no_trade"
  | "death_timing_improvement"
  | "death_with_favourable_trade"
  | "teamfight_death_no_call"
  | "tempo_break_death"
  | "deaths_while_resource_poor"
  | "stronger_side_assignment_logic"
  | "reset_tempo_linked_deaths";
type DeathTimingNoCallReason =
  | "invalid_match_payload"
  | "timeline_missing"
  | "death_event_unbound"
  | "teamfight_cluster_ambiguity"
  | "side_assignment_uncertain"
  | "objective_context_missing"
  | "contestability_unclear"
  | "favourable_trade_contradiction"
  | "sample_too_small"
  | "patch_context_mismatch"
  | "event_source_known_bug_zone"
  | "stronger_owner_concept";

type DeathTimingConceptSpec = {
  conceptId: "death_timing";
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
  secondaryTagCandidates: ConceptId[];
  strongerOwnerConcepts: ConceptId[];
  suppressionRules: string[];
  ownerHandoffRules: string[];
  requiredEvidenceAtoms: string[];
  supportingEvidenceAtoms: string[];
  weakeningEvidenceAtoms: string[];
  v1PositiveEpisodes: DeathTimingEpisode[];
  v1GuardedPositiveEpisodes: DeathTimingEpisode[];
  v1WeakeningEpisodes: DeathTimingEpisode[];
  laterEpisodes: DeathTimingEpisode[];
  relationTemplateIds: string[];
  noCallReasons: DeathTimingNoCallReason[];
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

export const deathTimingSpec = {
  conceptId: "death_timing",
  displayName: "Death timing",
  definition:
    "death_timing owns when a death is strategically costly because of timing, location, and what the map could or could not do afterward. It is not raw death count and it is not generic die less advice.",
  includes: [
    "Deaths shortly before important map windows.",
    "Deaths in isolated side-lane or late-game states when the map punishment is supported.",
    "Repeated deaths in a comparable phase or region with enough evidence.",
    "Deaths where no meaningful trade or map compensation is supported.",
  ],
  excludes: [
    "Raw death count without timing or map-state context.",
    "Generic die-less coaching.",
    "Teamfight deaths where the fight cluster makes ownership ambiguous.",
    "Deaths with favourable trades or stronger ownership by another concept.",
  ],
  ownerRule:
    "death_timing owns only when the timing, location, and supported follow-up make the death itself the strongest review owner.",
  surfaceGate: {
    v1OwnerCardMinimumConfidence: "medium",
    lowConfidenceBehavior:
      "Keep low-confidence death timing calls internal or use them as replay/manual review prompts.",
    productFacingOwnerCards:
      "V1 surfaced death_timing owner cards require a bound death event plus supported timing or map consequence.",
  },
  secondaryTagCandidates: [
    "objective_setup",
    "shutdown_handling",
    "side_rotation",
    "vision_fog",
    "fight_selection",
    "teamfight_positioning",
    "play_behind",
    "lead_conversion",
  ],
  strongerOwnerConcepts: [
    "objective_setup",
    "shutdown_handling",
    "side_rotation",
    "vision_fog",
    "fight_selection",
    "teamfight_positioning",
    "play_behind",
    "lead_conversion",
  ],
  suppressionRules: [
    "Suppress death_timing when objective_setup has a stronger objective-window explanation.",
    "Suppress death_timing when shutdown_handling has an explicit shutdown link and clear consequence.",
    "Suppress death_timing when fight_selection or teamfight_positioning better owns a clustered fight death.",
    "Suppress death_timing when a favourable trade contradicts the cost claim.",
  ],
  ownerHandoffRules: [
    "Hand off pre-objective deaths to objective_setup when setup evidence is stronger.",
    "Hand off bounty-linked deaths to shutdown_handling when explicit shutdown evidence is present.",
    "Hand off side-lane deaths to side_rotation when side assignment is the stronger explanation.",
    "Hand off fog deaths to vision_fog when unsafe vision/fog evidence is the strongest supported explanation.",
  ],
  requiredEvidenceAtoms: [
    "bound_death_event",
    "death_timestamp",
    "death_phase_or_region",
    "post_death_map_state",
  ],
  supportingEvidenceAtoms: [
    "objective_window_near_death",
    "side_lane_isolation",
    "late_game_death_context",
    "no_meaningful_trade_detected",
    "repeat_phase_region_history",
  ],
  weakeningEvidenceAtoms: [
    "favourable_trade_detected",
    "teamfight_cluster_ambiguity",
    "stronger_owner_concept_supported",
    "objective_or_shutdown_specific_link_stronger",
  ],
  v1PositiveEpisodes: [
    "pre_objective_death_base",
    "isolated_side_death",
    "late_game_punish_death",
    "repeated_phase_region_death",
    "death_with_no_trade",
  ],
  v1GuardedPositiveEpisodes: ["death_timing_improvement"],
  v1WeakeningEpisodes: [
    "death_with_favourable_trade",
    "teamfight_death_no_call",
  ],
  laterEpisodes: [
    "tempo_break_death",
    "deaths_while_resource_poor",
    "stronger_side_assignment_logic",
    "reset_tempo_linked_deaths",
  ],
  relationTemplateIds: [
    "death_timing_to_map_punish_window",
    "isolated_side_death_to_pressure_loss",
    "late_game_death_to_uncontested_map_event",
    "favourable_trade_suppresses_death_timing",
  ],
  noCallReasons: [
    "invalid_match_payload",
    "timeline_missing",
    "death_event_unbound",
    "teamfight_cluster_ambiguity",
    "side_assignment_uncertain",
    "objective_context_missing",
    "contestability_unclear",
    "favourable_trade_contradiction",
    "sample_too_small",
    "patch_context_mismatch",
    "event_source_known_bug_zone",
    "stronger_owner_concept",
  ],
  userFacingWordingTemplates: {
    low:
      "A death timing review may be useful, but the current evidence is too thin for a product-facing owner card.",
    medium:
      "The timing of this death may have made the next map window harder to play.",
    high:
      "The timing and follow-up around this death are strongly supported as the main review point.",
  },
  debugOnlyFields: [
    "raw death event IDs",
    "raw timeline payloads",
    "death clustering scores",
    "phase and region buckets",
    "side assignment traces",
    "objective window scores",
    "trade quality scores",
    "owner competition scores",
    "confidence math internals",
    "suppression reason codes",
  ],
  forbiddenClaims: [
    "Do not say die less.",
    "Do not say stop inting.",
    "Do not say you inted.",
    "Do not say you threw.",
    "Do not say bad positioning without replay or video evidence.",
    "Do not say bad map awareness.",
    "Do not say this death caused the loss.",
    "Do not make mental-state claims.",
  ],
  implementationBoundary: {
    v1: [
      "Pre-objective base death timing when objective_setup does not own.",
      "Isolated side death with supported map punishment.",
      "Late-game punish death with clear immediate consequence.",
      "Repeated phase or region death only with enough comparable local history.",
      "Death with no meaningful trade when evidence is clean.",
    ],
    v1_5: [
      "Better side assignment logic.",
      "Stronger repeatability checks across comparable games.",
      "Improvement checks after prior surfaced focus.",
    ],
    v2: [
      "Tempo-break deaths with richer reset and wave context.",
      "Deaths while resource-poor with item, HP, mana, or replay context.",
      "Reset/tempo-linked deaths with reliable recall and wave state evidence.",
    ],
    deferAvoid: [
      "Do not implement raw death count as death_timing.",
      "Do not surface generic die-less advice.",
      "Do not claim positioning without replay or video context.",
    ],
  },
} satisfies DeathTimingConceptSpec;
