import type { ConceptId } from "../concept.types";

type ConfidenceLevel = "low" | "medium" | "high";
type JunglePressureOwnerConcept = ConceptId | "no_call";
type JunglePressureEpisode =
  | "jungle_linked_death"
  | "repeated_jungle_linked_deaths"
  | "enemy_jungle_repeat_punish"
  | "jungle_pressure_no_call"
  | "proximity_only_support"
  | "repeated_explicit_jungle_punish"
  | "stronger_proximity_fight_logic"
  | "improvement_check_with_jungle_tracking_focus";
type JunglePressureNoCallReason =
  | "jungle_link_evidence_missing"
  | "proximity_only_inference"
  | "teamfight_cluster_ambiguity"
  | "timeline_quality_low"
  | "support_adc_pairing_ambiguous"
  | "ward_data_anomaly"
  | "stronger_owner_concept";

type JunglePressureConceptSpec = {
  conceptId: "jungle_pressure";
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
  hardGates: {
    explicitJungleLinkRequired: true;
    proximityAloneCanOwn: false;
    wardRegionFogCanReplaceExplicitLink: false;
    alliedJungleBlameAllowedWithoutExplicitEvidence: false;
    broadTeamfightClusterNoCallOrDefer: true;
  };
  jungleLinkContract: {
    explicitJungleLinkDefinition: string;
    allowedPatterns: string[];
    supportOnlyPatterns: string[];
    notAllowedForV1Ownership: string[];
  };
  secondaryTagCandidates: JunglePressureOwnerConcept[];
  strongerOwnerConcepts: JunglePressureOwnerConcept[];
  suppressionRules: string[];
  ownerHandoffRules: string[];
  requiredEvidenceAtoms: string[];
  supportingEvidenceAtoms: string[];
  weakeningEvidenceAtoms: string[];
  v1PositiveEpisodes: JunglePressureEpisode[];
  v1GuardedPositiveEpisodes: JunglePressureEpisode[];
  v1SupportOnlySignals: string[];
  v1NoCallSignals: string[];
  v1WeakeningEpisodes: JunglePressureEpisode[];
  laterEpisodes: JunglePressureEpisode[];
  relationTemplateIds: string[];
  noCallReasons: JunglePressureNoCallReason[];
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

export const junglePressureSpec = {
  conceptId: "jungle_pressure",
  displayName: "Jungle pressure",
  definition:
    "jungle_pressure owns only when explicit jungle-linked pressure or punish windows are visible and materially affect lane or early map state. It is not proximity-only pathing, allied jungler blame, or jungle gap.",
  includes: [
    "Enemy jungler as killer or assister in a lane-phase punish event.",
    "Explicit enemy jungle involvement in lane-phase player deaths.",
    "Repeated explicit jungle-linked deaths only with sufficient sample.",
  ],
  excludes: [
    "Proximity-only pathing.",
    "Allied jungler blame without explicit event evidence.",
    "Jungle gap claims.",
    "Broad teamfight clusters without clean jungle-linked lane punish evidence.",
  ],
  ownerRule:
    "jungle_pressure owns only when explicit enemy jungle-linked event evidence is the strongest supported story.",
  surfaceGate: {
    v1OwnerCardMinimumConfidence: "medium",
    lowConfidenceBehavior:
      "Keep low-confidence jungle pressure as support-only context or no-call.",
    productFacingOwnerCards:
      "V1 surfaced jungle_pressure owner cards require explicit jungle link in a lane-phase punish event.",
  },
  hardGates: {
    explicitJungleLinkRequired: true,
    proximityAloneCanOwn: false,
    wardRegionFogCanReplaceExplicitLink: false,
    alliedJungleBlameAllowedWithoutExplicitEvidence: false,
    broadTeamfightClusterNoCallOrDefer: true,
  },
  jungleLinkContract: {
    explicitJungleLinkDefinition:
      "Parsed kill/death event showing enemy jungler as killer or assister in a relevant lane-phase punish event.",
    allowedPatterns: [
      "Enemy jungler is killer in lane-phase player death.",
      "Enemy jungler is assister in lane-phase player death.",
      "Enemy jungler explicitly involved in lane-phase punish event.",
    ],
    supportOnlyPatterns: [
      "region pattern",
      "ward weakness",
      "probable hover",
      "proximity-only",
      "allied cover hints",
    ],
    notAllowedForV1Ownership: [
      "proximity only",
      "coarse pathing",
      "likely hover",
      "allied jungler absence",
      "broad teamfight cluster",
    ],
  },
  secondaryTagCandidates: [
    "lane_stability",
    "death_timing",
    "vision_fog",
    "objective_setup",
    "no_call",
  ],
  strongerOwnerConcepts: [
    "lane_stability",
    "death_timing",
    "vision_fog",
    "objective_setup",
    "no_call",
  ],
  suppressionRules: [
    "Suppress owner-grade jungle_pressure when explicit jungle link is missing.",
    "Suppress jungle_pressure when evidence is proximity-only.",
    "Suppress or no-call broad teamfight clusters.",
    "Suppress allied-jungle blame without explicit event evidence.",
  ],
  ownerHandoffRules: [
    "Hand off to lane_stability when lane-relative evidence is stronger and jungle link is absent.",
    "Hand off to death_timing when death timing owns but jungle pressure is only contextual.",
    "Hand off to vision_fog when fog/ward evidence owns and jungle link is support-only.",
    "Hand off to objective_setup when the explicit punish is primarily objective-window setup.",
  ],
  requiredEvidenceAtoms: [
    "explicit_enemy_jungle_link",
    "lane_phase_punish_event",
    "player_death_or_punish_event",
    "role_context_valid",
  ],
  supportingEvidenceAtoms: [
    "death region pattern",
    "ward weakness",
    "probable hover",
    "allied cover hints",
    "jungle pressure without death",
  ],
  weakeningEvidenceAtoms: [
    "proximity_only_inference",
    "teamfight_cluster_ambiguity",
    "timeline_quality_low",
    "ward_data_anomaly",
    "stronger_owner_concept_supported",
  ],
  v1PositiveEpisodes: ["jungle_linked_death"],
  v1GuardedPositiveEpisodes: [
    "repeated_jungle_linked_deaths",
    "enemy_jungle_repeat_punish",
  ],
  v1SupportOnlySignals: [
    "death region pattern",
    "ward weakness",
    "probable hover",
    "allied cover hints",
    "proximity-only signals",
    "jungle pressure without death",
  ],
  v1NoCallSignals: [
    "jungle_link_evidence_missing",
    "proximity_only_inference",
    "teamfight_cluster_ambiguity",
    "timeline_quality_low",
    "support_adc_pairing_ambiguous",
    "ward_data_anomaly",
    "stronger_owner_concept",
  ],
  v1WeakeningEpisodes: [
    "jungle_pressure_no_call",
    "proximity_only_support",
  ],
  laterEpisodes: [
    "repeated_explicit_jungle_punish",
    "stronger_proximity_fight_logic",
    "improvement_check_with_jungle_tracking_focus",
  ],
  relationTemplateIds: [
    "explicit_jungle_link_to_lane_punish",
    "proximity_only_stays_support_context",
    "teamfight_cluster_blocks_jungle_pressure_owner",
    "repeated_explicit_jungle_link_to_trend",
  ],
  noCallReasons: [
    "jungle_link_evidence_missing",
    "proximity_only_inference",
    "teamfight_cluster_ambiguity",
    "timeline_quality_low",
    "support_adc_pairing_ambiguous",
    "ward_data_anomaly",
    "stronger_owner_concept",
  ],
  userFacingWordingTemplates: {
    low:
      "Jungle pressure may be context, but the current evidence is not explicit enough for an owner card.",
    medium:
      "An explicit enemy jungle-linked punish event may be worth reviewing.",
    high:
      "Explicit jungle involvement strongly supports jungle pressure as the review focus for this lane-phase event.",
  },
  debugOnlyFields: [
    "raw kill event IDs",
    "killer and assister participant roles",
    "lane-phase timestamp bounds",
    "region pattern trace",
    "ward data anomaly flags",
    "teamfight clustering score",
    "proximity support trace",
    "owner competition scores",
    "confidence math internals",
  ],
  forbiddenClaims: [
    "Do not say jungle gap.",
    "Do not say your jungler ruined your lane.",
    "Do not say the jungler was hovering here from proximity-only evidence.",
    "Do not say you should have known the gank was coming.",
    "Do not blame allied jungler absence.",
  ],
  implementationBoundary: {
    v1: [
      "Owner-grade only with explicit jungle link.",
      "Explicit jungle link means enemy jungler killer or assister in lane-phase punish event.",
      "Ward/region/fog evidence may support but cannot replace explicit jungle link.",
      "Broad teamfight clusters no-call or defer.",
    ],
    v1_5: [
      "Repeated explicit jungle-linked punish with sufficient sample.",
      "Stronger proximity/fight logic.",
      "Better lane-phase and role-context validation.",
    ],
    v2: [
      "Improvement checks with jungle tracking focus.",
      "Replay/manual jungle pressure review.",
      "Stronger allied cover and countergank context.",
    ],
    deferAvoid: [
      "Do not own from proximity only.",
      "Do not infer allied jungler blame.",
      "Do not say jungle gap.",
    ],
  },
} satisfies JunglePressureConceptSpec;
