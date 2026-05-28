import type { ConceptId } from "../concept.types";

type ConfidenceLevel = "low" | "medium" | "high";
type ObjectiveSetupEpisode =
  | "pre_objective_death"
  | "objective_lost_after_death"
  | "objective_given_no_trade"
  | "objective_traded_with_value"
  | "late_arrival"
  | "late_reset_missed_window"
  | "contested_while_resource_poor"
  | "unsafe_objective_approach"
  | "repeated_setup_failure"
  | "setup_improvement"
  | "stronger_contestability_classification"
  | "side_lane_absence_suppression"
  | "comparable_game_weighting"
  | "improvement_check";
type ObjectiveSetupNoCallReason =
  | "timeline_missing"
  | "timeline_unusable"
  | "objective_type_unknown"
  | "objective_result_unknown"
  | "contestability_unknown"
  | "objective_link_too_weak"
  | "meaningful_trade_more_likely"
  | "impossible_or_unreasonable_contest"
  | "presence_and_role_ambiguity_too_high"
  | "stronger_owner_concept"
  | "insufficient_history_for_trend"
  | "patch_boundary_contaminates_comparison"
  | "item_or_position_data_too_sparse";
type PresenceStatus = "event_present" | "frame_present" | "not_present" | "unknown";
type ReadinessStatus = "ready" | "partly_ready" | "unready" | "unknown";

type ObjectiveSetupConceptSpec = {
  conceptId: "objective_setup";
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
  requiresContestabilityFor: ObjectiveSetupEpisode[];
  allowsSupportOnlyWhen: string[];
  requiredEvidenceAtoms: string[];
  supportingEvidenceAtoms: string[];
  weakeningEvidenceAtoms: string[];
  v1PositiveEpisodes: ObjectiveSetupEpisode[];
  v1GuardedPositiveEpisodes: ObjectiveSetupEpisode[];
  v1WeakeningEpisodes: ObjectiveSetupEpisode[];
  laterEpisodes: ObjectiveSetupEpisode[];
  relationTemplateIds: string[];
  noCallReasons: ObjectiveSetupNoCallReason[];
  operationalDefaults: {
    setupWindowsSeconds: {
      dragon: { beforeObjective: number; afterObjective: number };
      herald: { beforeObjective: number; afterObjective: number };
      baron: { beforeObjective: number; afterObjective: number };
      elder: { beforeObjective: number; afterObjective: number };
    };
    readyWindowSeconds: {
      startsBeforeObjective: number;
      endsBeforeObjective: number;
    };
    tradeWindowSeconds: {
      beforeObjective: number;
      afterObjective: number;
    };
    hpManaReadiness: {
      publicRiotMatchTimelineData: "forbidden";
      allowedPhase: "v2";
      allowedWhen: string[];
    };
  };
  presenceStatusValues: PresenceStatus[];
  readinessStatusValues: ReadinessStatus[];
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

export const objectiveSetupSpec = {
  conceptId: "objective_setup",
  displayName: "Objective setup",
  definition:
    "Pre-objective preparation and readiness around major objective windows, especially deaths, setup timing, contestability, and trade context.",
  includes: [
    "Deaths shortly before major objectives.",
    "Objective losses linked to a supported pre-objective setup failure.",
    "Guarded no-trade objective gives only when contestability and trade evidence are clean.",
    "Support-only presence/readiness evidence when event and frame evidence are clean.",
  ],
  excludes: [
    "Generic macro diagnosis.",
    "Fight execution after setup was already adequate.",
    "Objective trades with supported value.",
    "Weak objective links where death_timing, reset_tempo, early_economy, or another owner is stronger.",
  ],
  ownerRule:
    "objective_setup owns only when pre-objective preparation/readiness is the strongest supported explanation.",
  surfaceGate: {
    v1OwnerCardMinimumConfidence: "medium",
    lowConfidenceBehavior:
      "Keep internal or convert to replay/manual review prompt instead of product-facing owner card.",
    productFacingOwnerCards:
      "V1 surfaced objective_setup owner cards require medium confidence or better.",
  },
  secondaryTagCandidates: [
    "death_timing",
    "vision_fog",
    "side_rotation",
    "objective_trade",
    "reset_tempo",
    "early_economy",
    "fight_selection",
  ],
  strongerOwnerConcepts: [
    "objective_trade",
    "fight_selection",
    "death_timing",
    "side_rotation",
    "vision_fog",
    "reset_tempo",
    "early_economy",
  ],
  suppressionRules: [
    "Suppress objective_setup when objective_trade is stronger.",
    "Suppress objective_setup when fight_selection is stronger because setup looked adequate and failure happened after the fight started.",
    "Suppress objective_setup when death_timing is stronger because objective linkage is weak.",
    "Suppress objective_setup when early_economy or reset_tempo is stronger and objective context is only downstream.",
    "No-call when failed setup cannot be defended more strongly than reasonable give, good trade, bad fight after setup, or general punishability.",
  ],
  ownerHandoffRules: [
    "objective_traded_with_value should usually hand off owner to objective_trade.",
    "Deaths weakly linked to objectives should hand off owner to death_timing.",
    "Adequate setup followed by poor fight execution should hand off owner to fight_selection.",
    "Reset or economy constraints that explain the window should hand off owner to reset_tempo or early_economy.",
  ],
  requiresContestabilityFor: ["objective_given_no_trade"],
  allowsSupportOnlyWhen: [
    "Presence/absence may support V1 only when event evidence and frame evidence are clean.",
    "Presence/absence should not be eagerly surfaced as a V1 explanation.",
    "Role ambiguity must be low enough to avoid overclaiming absence.",
  ],
  requiredEvidenceAtoms: [
    "major_objective_event",
    "objective_timestamp",
    "player_relevant_timeline_event_or_frame",
    "objective_link_strength",
  ],
  supportingEvidenceAtoms: [
    "pre_objective_death_window",
    "objective_lost_after_death",
    "team_objective_trade_absence",
    "vision_or_region_context",
    "repeat_recent_objective_setup_signal",
  ],
  weakeningEvidenceAtoms: [
    "meaningful_trade_supported",
    "impossible_or_unreasonable_contest",
    "setup_looked_adequate_before_fight",
    "weak_objective_link",
    "stronger_owner_concept_supported",
  ],
  v1PositiveEpisodes: [
    "pre_objective_death",
    "objective_lost_after_death",
  ],
  v1GuardedPositiveEpisodes: ["objective_given_no_trade"],
  v1WeakeningEpisodes: ["objective_traded_with_value"],
  laterEpisodes: [
    "late_arrival",
    "late_reset_missed_window",
    "contested_while_resource_poor",
    "unsafe_objective_approach",
    "repeated_setup_failure",
    "setup_improvement",
    "stronger_contestability_classification",
    "side_lane_absence_suppression",
    "comparable_game_weighting",
    "improvement_check",
  ],
  relationTemplateIds: [
    "pre_objective_death_to_missed_setup",
    "missed_setup_to_objective_disadvantage",
    "objective_trade_suppresses_setup_blame",
    "adequate_setup_hands_off_to_fight_selection",
  ],
  noCallReasons: [
    "timeline_missing",
    "timeline_unusable",
    "objective_type_unknown",
    "objective_result_unknown",
    "contestability_unknown",
    "objective_link_too_weak",
    "meaningful_trade_more_likely",
    "impossible_or_unreasonable_contest",
    "presence_and_role_ambiguity_too_high",
    "stronger_owner_concept",
    "insufficient_history_for_trend",
    "patch_boundary_contaminates_comparison",
    "item_or_position_data_too_sparse",
  ],
  operationalDefaults: {
    setupWindowsSeconds: {
      dragon: { beforeObjective: 90, afterObjective: 15 },
      herald: { beforeObjective: 90, afterObjective: 15 },
      baron: { beforeObjective: 105, afterObjective: 20 },
      elder: { beforeObjective: 105, afterObjective: 20 },
    },
    readyWindowSeconds: {
      startsBeforeObjective: 45,
      endsBeforeObjective: 5,
    },
    tradeWindowSeconds: {
      beforeObjective: 20,
      afterObjective: 75,
    },
    hpManaReadiness: {
      publicRiotMatchTimelineData: "forbidden",
      allowedPhase: "v2",
      allowedWhen: [
        "Replay analysis supports it.",
        "Live-client context supports it.",
        "Manual context supports it.",
      ],
    },
  },
  presenceStatusValues: [
    "event_present",
    "frame_present",
    "not_present",
    "unknown",
  ],
  readinessStatusValues: ["ready", "partly_ready", "unready", "unknown"],
  userFacingWordingTemplates: {
    low:
      "This may be worth reviewing, but the current evidence is not strong enough for an owner card.",
    medium:
      "Objective setup timing may have made this objective window harder to play.",
    high:
      "Objective setup timing is strongly supported as a key review point for this objective window.",
  },
  debugOnlyFields: [
    "raw event IDs",
    "raw timeline payloads",
    "heuristic window thresholds",
    "distance/objective scores",
    "region polygon IDs",
    "present/readiness computation traces",
    "reset proxy trace",
    "contestability raw score",
    "owner competition scores",
    "contradiction penalties",
    "patch contamination flags",
    "timeline anomaly flags",
    "suppression reason codes",
    "confidence math internals",
    "unresolved conflicts",
  ],
  forbiddenClaims: [
    "Do not say you threw.",
    "Do not say you lost because of this.",
    "Do not say bad macro.",
    "Do not say bad map awareness.",
    "Do not say you should always contest.",
    "Do not say your death caused the objective loss.",
    "Do not make HP/mana claims from public Riot match/timeline data.",
    "Do not blame team communication.",
    "Do not make mental-state claims.",
  ],
  implementationBoundary: {
    v1: [
      "pre_objective_death",
      "objective_lost_after_death",
      "objective_given_no_trade only with contestability resolved",
      "objective_traded_with_value as weakening or owner handoff",
      "medium confidence or better required for product owner card",
    ],
    v1_5: [
      "late_arrival",
      "late_reset_missed_window",
      "contested_while_resource_poor",
      "unsafe_objective_approach",
      "stronger contestability classification",
    ],
    v2: [
      "hp_mana_readiness when replay, live-client, or manual context supports it",
      "side-lane absence suppression",
      "comparable-game weighting",
      "setup_improvement",
      "improvement_check",
    ],
    deferAvoid: [
      "Do not infer HP or mana readiness from public Riot match/timeline data.",
      "Do not surface presence/absence as eager V1 explanation.",
      "Do not implement team communication blame.",
    ],
  },
} satisfies ObjectiveSetupConceptSpec;
