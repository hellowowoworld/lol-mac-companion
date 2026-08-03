import type { ConceptDefinition } from "../concept.types";

export const resetTempoSpec = {
  conceptId: "reset_tempo",
  displayName: "Reset Tempo",
  description:
    "Reviews spend timing and return timing when generated value is converted into usable power too late. It is not low income by itself and not a wave-state or recall-blame claim.",
  ownerGrade: true,
  requiresTimeline: true,
  includes: [
    "Clean purchase timing around important lane, fight, or objective windows.",
    "Late reset missed window when item-event quality is clean.",
    "Purchase after lost objective or fight window.",
    "Near-even CS with gold or item timing lag when item timing support is clean.",
    "Support-only held-gold proxy unless a trusted live source exists."
  ],
  excludes: [
    "HP or mana recall judgments from public post-game data.",
    "Owner-grade post-game probably held gold logic.",
    "Exact you should have recalled here claims.",
    "Exact wave-state blame.",
    "Team-wide sync ownership.",
    "Low-income ownership when early_economy is the core issue."
  ],
  ownerRule:
    "reset_tempo owns only when clean item-event evidence shows spend or return timing degraded readiness around a relevant window and stronger objective_setup, team_sync, or early_economy stories do not own.",
  deferTo: ["objective_setup", "team_sync", "early_economy", "lead_conversion", "wave_state", "death_timing"],
  secondaryTagCandidates: [
    "early_economy",
    "objective_setup",
    "death_timing",
    "team_sync",
    "lead_conversion",
    "wave_state"
  ],
  requiredEvidenceAtoms: ["item_purchase_timing", "item_purchase_quality", "timeline_quality_flag"],
  supportingEvidenceAtoms: [
    "held_gold_proxy",
    "checkpoint_gold_10",
    "checkpoint_gold_15",
    "objective_timestamp",
    "objective_result",
    "fight_joinability",
    "trade_value"
  ],
  weakeningEvidenceAtoms: ["held_gold_proxy", "patch_version", "role_context", "objective_contestability"],
  derivedEpisodeTypes: [
    "late_rotation_to_fight",
    "objective_lost_after_death",
    "low_checkpoint_economy",
    "economy_deficit_persisted"
  ],
  relationTemplateIds: [
    "checkpoint_deficit_to_delayed_item_timing",
    "economy_deficit_to_lower_objective_readiness",
    "missed_setup_to_objective_disadvantage",
    "death_timing_to_map_punish_window"
  ],
  noCallReasons: [
    "item_event_missing",
    "item_event_anomaly",
    "held_gold_untrusted",
    "patch_context_mismatch",
    "stronger_owner_concept",
    "objective_link_too_weak"
  ],
  forbiddenClaims: [
    "reset better",
    "you should have recalled here",
    "bad wave",
    "you recalled on a bad wave",
    "bad macro",
    "HP/mana claims from public data",
    "you threw"
  ],
  trendLabels: ["single_match", "recent_trend", "improvement_check", "connected_issue"],
  implementationBoundary: {
    v1: [
      "Require clean item-event support for owner-grade reset_tempo.",
      "Use clean purchase timing around important lane, fight, or objective windows.",
      "Support late reset missed window only when item timing evidence is clean.",
      "Support purchase after lost objective or fight window.",
      "Support near-even CS but gold or item lag only when item timing support is clean.",
      "Treat held-gold proxy as support-only unless a trusted live source exists."
    ],
    v1_5: [
      "Improve item-event quality checks and patch-aware item context.",
      "Separate individual reset timing from emerging team_sync concepts."
    ],
    v2: [
      "Use live-client, replay, or manual context for HP, mana, exact recall timing, and team-wide sync."
    ],
    deferAvoid: [
      "Do not make HP/mana recall judgments from public post-game data.",
      "Do not own from probably held gold logic.",
      "Do not say the player should have recalled at an exact time.",
      "Do not claim exact wave-state blame.",
      "Do not own team-wide sync in V1."
    ]
  },
  userFacingWordingTemplates: {
    low: "Reset timing may be worth checking, but the item-event or timing evidence is not clean enough to own the review.",
    medium:
      "The item timing around a key window suggests spend or return timing may have reduced readiness.",
    high: "Clean item-event timing and repeated window evidence support reset tempo as the main review focus.",
    no_call:
      "Gold or item data exists, but without clean item-event support this should not become a reset-tempo claim."
  },
  debugOnlyFields: [
    "raw item event ids",
    "raw payload refs",
    "item-event quality flags",
    "held-gold proxy trace",
    "patch item-context trace",
    "confidence internals",
    "anomaly flags",
    "suppression traces",
    "contradiction traces",
    "owner-resolution traces"
  ]
} satisfies ConceptDefinition;
