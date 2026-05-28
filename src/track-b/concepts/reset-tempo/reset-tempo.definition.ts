import type { ConceptId } from "../concept.types";

type ConfidenceLevel = "low" | "medium" | "high";
type ResetTempoEpisode =
  | "late_reset_missed_window"
  | "purchase_after_lost_objective"
  | "near_even_cs_but_gold_lag"
  | "reset_before_objective_good"
  | "large_held_gold_before_fight"
  | "item_event_missing"
  | "item_event_anomaly"
  | "patch_context_mismatch"
  | "held_gold_untrusted"
  | "stronger_item_stream_validation"
  | "replay_confirmed_reset_quality"
  | "team_sync_reset_window"
  | "improvement_check_with_focus_contract";
type ResetTempoNoCallReason =
  | "item_event_missing"
  | "item_event_anomaly"
  | "patch_context_mismatch"
  | "held_gold_untrusted"
  | "objective_link_too_weak"
  | "stronger_owner_concept"
  | "sample_too_small";

type ResetTempoConceptSpec = {
  conceptId: "reset_tempo";
  displayName: string;
  definition: string;
  includes: string[];
  excludes: string[];
  ownerRule: string;
  surfaceGate: {
    v1OwnerCardMinimumConfidence: ConfidenceLevel;
    highConfidenceRequires: string[];
    lowConfidenceBehavior: string;
  };
  hardGates: {
    cleanItemPurchaseEventDataRequired: true;
    cleanItemEventQualityFlagRequired: true;
    patchItemMetadataMatchedRequired: true;
    inferredHeldGoldAloneCanOwn: false;
    publicPostGameHpManaReadinessClaimsAllowed: false;
  };
  secondaryTagCandidates: ConceptId[];
  strongerOwnerConcepts: ConceptId[];
  suppressionRules: string[];
  ownerHandoffRules: string[];
  requiredEvidenceAtoms: string[];
  supportingEvidenceAtoms: string[];
  weakeningEvidenceAtoms: string[];
  v1PositiveEpisodes: ResetTempoEpisode[];
  v1GuardedPositiveEpisodes: ResetTempoEpisode[];
  v1SupportOnlySignals: string[];
  v1NoCallSignals: string[];
  v1WeakeningEpisodes: ResetTempoEpisode[];
  laterEpisodes: ResetTempoEpisode[];
  relationTemplateIds: string[];
  noCallReasons: ResetTempoNoCallReason[];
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

export const resetTempoSpec = {
  conceptId: "reset_tempo",
  displayName: "Reset tempo",
  definition:
    "reset_tempo owns when clean evidence shows spend timing, purchase timing, or return timing degraded readiness around a relevant lane, fight, or objective window. It is not raw low income and it is not a generic reset better card.",
  includes: [
    "Late resets that miss a relevant lane, fight, or objective window.",
    "Purchases that happen after a lost objective when clean item event data supports the timing.",
    "Near-even CS with gold lag when spend timing is supported by clean purchase data.",
    "Positive reset-before-objective moments when framed as supporting insight.",
  ],
  excludes: [
    "Raw low income without purchase or return timing evidence.",
    "Inferred held gold without trusted live/source item data.",
    "HP or mana readiness claims from public post-game data.",
    "Generic reset better advice.",
  ],
  ownerRule:
    "reset_tempo owns only when clean item or return timing evidence shows readiness was degraded around a relevant window and no stronger owner better explains the outcome.",
  surfaceGate: {
    v1OwnerCardMinimumConfidence: "medium",
    highConfidenceRequires: [
      "clean item-event quality",
      "stable patch/item context",
      "no missing purchase-support atoms",
    ],
    lowConfidenceBehavior:
      "Keep low-confidence reset tempo calls internal or as purchase-timing debug prompts.",
  },
  hardGates: {
    cleanItemPurchaseEventDataRequired: true,
    cleanItemEventQualityFlagRequired: true,
    patchItemMetadataMatchedRequired: true,
    inferredHeldGoldAloneCanOwn: false,
    publicPostGameHpManaReadinessClaimsAllowed: false,
  },
  secondaryTagCandidates: [
    "objective_setup",
    "team_sync",
    "lead_conversion",
    "early_economy",
    "play_behind",
  ],
  strongerOwnerConcepts: [
    "objective_setup",
    "team_sync",
    "lead_conversion",
    "early_economy",
  ],
  suppressionRules: [
    "Suppress reset_tempo when clean item purchase events are missing or anomalous.",
    "Suppress reset_tempo when objective linkage is weak.",
    "Suppress owner-grade reset_tempo when held gold is only inferred.",
    "Suppress HP/mana readiness wording from public Riot match/timeline data.",
  ],
  ownerHandoffRules: [
    "Hand off to objective_setup when setup evidence is stronger than purchase timing.",
    "Hand off to team_sync when synchronized reset or arrival timing is the central issue.",
    "Hand off to lead_conversion when broader lead conversion owns and reset timing is secondary.",
    "Hand off to early_economy when checkpoint output is clear but purchase timing is not.",
  ],
  requiredEvidenceAtoms: [
    "clean_item_purchase_event",
    "item_event_quality_clean",
    "relevant_lane_fight_or_objective_window",
    "purchase_or_return_timing_delta",
  ],
  supportingEvidenceAtoms: [
    "held_gold_proxy_with_source_warning",
    "return_to_map_timing",
    "partial_item_stream",
    "gold_spent_total",
    "item_purchase_value",
  ],
  weakeningEvidenceAtoms: [
    "item_event_missing",
    "item_event_anomaly",
    "patch_context_mismatch",
    "held_gold_untrusted",
    "objective_link_too_weak",
  ],
  v1PositiveEpisodes: [
    "late_reset_missed_window",
    "purchase_after_lost_objective",
    "near_even_cs_but_gold_lag",
  ],
  v1GuardedPositiveEpisodes: [
    "reset_before_objective_good",
    "large_held_gold_before_fight",
  ],
  v1SupportOnlySignals: [
    "held_gold proxy without trusted live source",
    "return-to-map timing",
    "partial item stream",
    "gold_spent_total",
    "item purchase value",
  ],
  v1NoCallSignals: [
    "item_event_missing",
    "item_event_anomaly",
    "patch_context_mismatch for item data",
    "pure probably held gold",
    "held_gold_untrusted",
    "HP/mana claims from public post-game data",
  ],
  v1WeakeningEpisodes: [
    "item_event_missing",
    "item_event_anomaly",
    "patch_context_mismatch",
    "held_gold_untrusted",
  ],
  laterEpisodes: [
    "stronger_item_stream_validation",
    "replay_confirmed_reset_quality",
    "team_sync_reset_window",
    "improvement_check_with_focus_contract",
  ],
  relationTemplateIds: [
    "late_purchase_to_objective_readiness_loss",
    "return_timing_to_missed_window",
    "clean_reset_to_positive_objective_setup",
    "held_gold_proxy_stays_support_only",
  ],
  noCallReasons: [
    "item_event_missing",
    "item_event_anomaly",
    "patch_context_mismatch",
    "held_gold_untrusted",
    "objective_link_too_weak",
    "stronger_owner_concept",
    "sample_too_small",
  ],
  userFacingWordingTemplates: {
    low:
      "Reset timing may be worth reviewing, but purchase or return timing evidence is not clean enough to own the review.",
    medium:
      "Purchase or return timing may have reduced readiness for the next relevant window.",
    high:
      "Clean item and timing evidence strongly supports reset tempo as the review focus for this window.",
  },
  debugOnlyFields: [
    "raw item purchase events",
    "item event quality flags",
    "patch item metadata version",
    "held gold proxy trace",
    "return-to-map timestamp trace",
    "purchase value lookup",
    "objective/fight link scores",
    "confidence math internals",
  ],
  forbiddenClaims: [
    "Do not say reset better.",
    "Do not say bad macro.",
    "Do not make HP/mana readiness claims from public data.",
    "Do not claim probably held gold as owner-grade evidence.",
    "Do not say this one game proves a pattern.",
  ],
  implementationBoundary: {
    v1: [
      "Owner-grade only with clean item purchase event data.",
      "Require clean item_event_quality_flag and sufficiently matched patch/item metadata.",
      "large_held_gold_before_fight is owner-grade only with trusted live/source held gold.",
      "reset_before_objective_good is positive/supporting insight.",
    ],
    v1_5: [
      "Stronger item stream validation.",
      "Better return-to-map timing.",
      "Team sync reset window as stronger owner candidate.",
    ],
    v2: [
      "Replay-confirmed reset quality.",
      "Improvement checks with focus contract.",
      "HP/mana readiness only with replay/live/manual context.",
    ],
    deferAvoid: [
      "Do not own from inferred held gold alone.",
      "Do not make HP/mana readiness claims from public Riot data.",
      "Do not surface generic reset better advice.",
    ],
  },
} satisfies ResetTempoConceptSpec;
