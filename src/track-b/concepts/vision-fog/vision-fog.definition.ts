import type { DeepConceptSpec } from "../concept-spec.types";
import type { ConceptId } from "../concept.types";

type ConfidenceLevel = "low" | "medium" | "high";
type VisionFogEpisode =
  | "river_fog_death"
  | "objective_approach_death"
  | "enemy_jungle_entry_death"
  | "repeated_fog_region_death"
  | "vision_fog_no_call"
  | "low_vision_objective_approach_support"
  | "replay_confirmed_fog_pathing"
  | "improvement_check_with_vision_plan";
type VisionFogNoCallReason =
  | "vision_score_only"
  | "death_region_uncertain"
  | "ward_data_anomaly"
  | "fight_cluster_ambiguous"
  | "objective_link_too_weak"
  | "timeline_quality_low"
  | "stronger_owner_concept"
  | "sample_too_small"
  | "patch_context_mismatch"
  | "malformed_match_flag"
  | "role_context_uncertain";

type VisionFogConceptSpec = DeepConceptSpec<{
  conceptId: "vision_fog";
  surfaceGate: {
    v1OwnerCardMinimumConfidence: ConfidenceLevel;
    lowConfidenceBehavior: string;
    productFacingOwnerCards: string;
  };
  hardGates: {
    visionScoreAloneCanOwn: false;
    wardTotalsAloneCanOwn: false;
    deathRegionRequiredForOwnerGrade: true;
    anomalousWardDataBlocksWardCentricOwnership: true;
    denseClusteredFightExecutionBlocksOwnership: true;
    v1OwnershipDeathOrRecurrenceBased: true;
    nonDeathWeakVisionApproachSupportOnlyInV1: true;
  };
  regionVisionModel: {
    v1OwnershipStartsWith: string[];
    supportOnly: string[];
    noCall: string[];
    debugOnly: string[];
  };
  secondaryTagCandidates: ConceptId[];
  strongerOwnerConcepts: ConceptId[];
  v1PositiveEpisodes: VisionFogEpisode[];
  v1GuardedPositiveEpisodes: VisionFogEpisode[];
  v1SupportOnlySignals: string[];
  v1NoCallSignals: string[];
  v1WeakeningEpisodes: VisionFogEpisode[];
  laterEpisodes: VisionFogEpisode[];
  noCallReasons: VisionFogNoCallReason[];
  userFacingWordingTemplates: Record<ConfidenceLevel, string>;
}>;

export const visionFogSpec = {
  conceptId: "vision_fog",
  displayName: "Vision and fog",
  definition:
    "vision_fog owns when the player's exposure to low-information space is the most specific supported explanation. It is not generic map awareness, raw vision score, ward more advice, or teamfight positioning.",
  includes: [
    "Deaths in river, objective approach, or enemy jungle fog regions.",
    "Repeated deaths in the same low-information region.",
    "Objective approach deaths where region and timing evidence are clear.",
    "Ward or vision signals only as support when event evidence leads.",
  ],
  excludes: [
    "Raw vision score or ward totals as owner evidence.",
    "Generic bad map awareness or ward more coaching.",
    "Dense clustered fight execution cases.",
    "Teamfight positioning, target selection, or spacing claims.",
  ],
  ownerRule:
    "vision_fog owns only when region, timing, and death/recurrence evidence make low-information exposure the strongest supported explanation.",
  surfaceGate: {
    v1OwnerCardMinimumConfidence: "medium",
    lowConfidenceBehavior:
      "Keep low-confidence vision/fog calls as support context or replay review prompts.",
    productFacingOwnerCards:
      "V1 surfaced vision_fog owner cards require death-region or recurrence evidence, not vision score alone.",
  },
  hardGates: {
    visionScoreAloneCanOwn: false,
    wardTotalsAloneCanOwn: false,
    deathRegionRequiredForOwnerGrade: true,
    anomalousWardDataBlocksWardCentricOwnership: true,
    denseClusteredFightExecutionBlocksOwnership: true,
    v1OwnershipDeathOrRecurrenceBased: true,
    nonDeathWeakVisionApproachSupportOnlyInV1: true,
  },
  regionVisionModel: {
    v1OwnershipStartsWith: [
      "death region bucket",
      "timing context",
      "recurrence",
    ],
    supportOnly: [
      "vision score",
      "ward totals",
      "ward events if anomaly-free",
    ],
    noCall: [
      "region uncertain",
      "ward anomaly if ward evidence is central",
      "dense teamfight",
    ],
    debugOnly: [
      "raw region polygons",
      "raw ward payloads",
    ],
  },
  secondaryTagCandidates: [
    "objective_setup",
    "death_timing",
    "jungle_pressure",
    "teamfight_positioning",
    "side_rotation",
  ],
  strongerOwnerConcepts: [
    "objective_setup",
    "death_timing",
    "jungle_pressure",
    "teamfight_positioning",
    "side_rotation",
  ],
  suppressionRules: [
    "Suppress vision_fog when only vision score or ward totals are available.",
    "Suppress vision_fog when death region is uncertain.",
    "Suppress vision_fog when ward data is anomalous and central to the claim.",
    "Suppress vision_fog inside dense clustered fight execution cases.",
  ],
  ownerHandoffRules: [
    "Hand off objective-window approach deaths to objective_setup when setup evidence is stronger.",
    "Hand off simple costly deaths to death_timing when fog linkage is weak.",
    "Hand off enemy jungler punish events to jungle_pressure when explicit jungle link owns.",
    "Hand off dense fight spacing or execution cases to teamfight_positioning or no_call.",
  ],
  requiredEvidenceAtoms: [
    "death_region_bucket",
    "timing_context",
    "low_information_region_context",
    "death_or_recurrence_evidence",
  ],
  supportingEvidenceAtoms: [
    "vision_score_final",
    "vision_score_per_min",
    "wards_placed_total",
    "control_wards_placed_total",
    "wards_killed_total",
    "ward_events_local",
    "low_vision_objective_approach",
  ],
  weakeningEvidenceAtoms: [
    "vision_score_only",
    "death_region_uncertain",
    "ward_data_anomaly",
    "fight_cluster_ambiguous",
    "stronger_owner_concept_supported",
  ],
  v1PositiveEpisodes: [
    "river_fog_death",
    "objective_approach_death",
    "enemy_jungle_entry_death",
    "repeated_fog_region_death",
  ],
  v1GuardedPositiveEpisodes: [],
  v1SupportOnlySignals: [
    "vision_score_final",
    "vision_score_per_min",
    "wards_placed_total",
    "control_wards_placed_total",
    "wards_killed_total",
    "ward_events_local",
    "low_vision_objective_approach",
  ],
  v1NoCallSignals: [
    "vision_score_only",
    "death_region_uncertain",
    "ward_data_anomaly",
    "fight_cluster_ambiguous",
    "objective_link_too_weak",
    "timeline_quality_low",
    "stronger_owner_concept",
  ],
  v1WeakeningEpisodes: [
    "vision_fog_no_call",
    "low_vision_objective_approach_support",
  ],
  laterEpisodes: [
    "replay_confirmed_fog_pathing",
    "improvement_check_with_vision_plan",
  ],
  relationTemplateIds: [
    "fog_region_death_to_low_information_exposure",
    "objective_approach_death_to_setup_or_fog_competition",
    "vision_score_stays_support_only",
    "dense_fight_hands_off_to_teamfight_positioning",
  ],
  noCallReasons: [
    "vision_score_only",
    "death_region_uncertain",
    "ward_data_anomaly",
    "fight_cluster_ambiguous",
    "objective_link_too_weak",
    "timeline_quality_low",
    "stronger_owner_concept",
    "sample_too_small",
    "patch_context_mismatch",
    "malformed_match_flag",
    "role_context_uncertain",
  ],
  userFacingWordingTemplates: {
    low:
      "Vision and fog may be relevant, but the current evidence is not specific enough for an owner card.",
    medium:
      "A death in low-information space may be worth reviewing as the main setup risk.",
    high:
      "Repeated or clearly timed fog-region deaths strongly support vision/fog exposure as the review focus.",
  },
  debugOnlyFields: [
    "raw region polygons",
    "raw ward payloads",
    "death region bucket trace",
    "ward anomaly flags",
    "fight cluster score",
    "objective link score",
    "owner competition scores",
    "confidence math internals",
  ],
  forbiddenClaims: [
    "Do not say ward more.",
    "Do not say bad map awareness.",
    "Do not say you facechecked.",
    "Do not say bad macro.",
    "Do not say you threw.",
    "Do not say this definitely lost the game.",
  ],
  implementationBoundary: {
    v1: [
      "Owner-grade vision_fog starts from death region bucket, timing context, and recurrence.",
      "Vision score and ward totals are support-only.",
      "Non-death weak vision approach is support-only.",
      "Dense clustered fight execution cases no-call or hand off.",
    ],
    v1_5: [
      "Better region and ward anomaly modelling.",
      "Repeated fog-region death trend checks.",
      "Objective approach distinction between setup and fog owners.",
    ],
    v2: [
      "Replay-confirmed fog pathing.",
      "Improvement checks with vision plan.",
      "Richer ward placement and enemy information context.",
    ],
    deferAvoid: [
      "Do not own from vision score alone.",
      "Do not own from ward totals alone.",
      "Do not use generic map awareness wording.",
    ],
  },
} satisfies VisionFogConceptSpec;
