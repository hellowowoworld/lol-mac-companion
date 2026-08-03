import type { ConceptDefinition } from "../concept.types";

export const waveStateSpec = {
  conceptId: "wave_state",
  displayName: "Wave State",
  description:
    "Provides review-prompt context for possible lane-exit tax, recall wave, or roam wave issues. It is deliberately not owner-grade from Riot match or timeline data alone.",
  ownerGrade: false,
  requiresTimeline: true,
  includes: [
    "Lane-exit tax support when a later economy or timing cost is visible.",
    "Suspected bad recall wave as hypothesis only.",
    "Suspected bad roam wave as hypothesis only.",
    "Secondary-tag or review-prompt usage.",
    "Repeated suspicion clustering only as support, not owner-grade ownership."
  ],
  excludes: [
    "Owner-grade wave claims from Riot match or timeline data alone.",
    "Exact freeze claims.",
    "Exact crash claims.",
    "Exact bounce claims.",
    "Exact slow-push claims.",
    "You mismanaged the wave claims.",
    "You recalled on a bad wave as a settled conclusion."
  ],
  ownerRule:
    "wave_state should no-call or stay support-only in V1 unless replay or manual confirmation exists; early_economy, reset_tempo, lane_stability, or side_rotation should own almost all Riot-only cases.",
  deferTo: ["early_economy", "reset_tempo", "lane_stability", "side_rotation"],
  secondaryTagCandidates: ["early_economy", "reset_tempo", "lane_stability", "side_rotation"],
  requiredEvidenceAtoms: ["role_context", "timeline_quality_flag"],
  supportingEvidenceAtoms: [
    "checkpoint_cs_10",
    "checkpoint_cs_15",
    "checkpoint_gold_10",
    "checkpoint_gold_15",
    "item_purchase_timing",
    "side_assignment",
    "position_snapshot_quality"
  ],
  weakeningEvidenceAtoms: ["timeline_quality_flag", "role_context", "position_snapshot_quality"],
  derivedEpisodeTypes: [
    "wave_state_uncertain_no_call",
    "low_checkpoint_economy",
    "late_rotation_to_fight",
    "lane_checkpoint_deficit"
  ],
  relationTemplateIds: [
    "checkpoint_deficit_to_delayed_item_timing",
    "lane_checkpoint_gap_to_stability_review",
    "side_absence_to_objective_loss_without_trade"
  ],
  noCallReasons: [
    "wave_state_not_observable",
    "timeline_quality_low",
    "role_context_uncertain",
    "stronger_owner_concept",
    "checkpoint_data_missing",
    "item_event_missing"
  ],
  forbiddenClaims: [
    "you mismanaged the wave",
    "you recalled on a bad wave",
    "bad crash",
    "bad bounce",
    "bad freeze",
    "you should always crash before roaming",
    "bad macro"
  ],
  trendLabels: ["single_match", "recent_trend", "improvement_check"],
  implementationBoundary: {
    v1: [
      "Use lane-exit tax only as support.",
      "Use review-prompt wording only.",
      "Use secondary-tag usage only.",
      "Use repeated suspicion clustering as support, not owner-grade ownership.",
      "Keep wave_state non-owner-grade from Riot-only data."
    ],
    v1_5: [
      "Allow stronger review prompts when repeated local suspicion aligns with early_economy, reset_tempo, lane_stability, or side_rotation."
    ],
    v2: [
      "Require replay or manual confirmation for owner-grade wave claims.",
      "Use richer minion-state evidence before discussing freeze, crash, bounce, or slow-push."
    ],
    deferAvoid: [
      "Do not make owner-grade wave claims from Riot-only data.",
      "Do not claim exact freeze, crash, bounce, or slow-push.",
      "Do not say the player mismanaged the wave.",
      "Do not say the player recalled on a bad wave as a settled conclusion."
    ]
  },
  userFacingWordingTemplates: {
    low: "Wave state may be a useful replay question, but Riot-only data cannot confirm it.",
    medium:
      "Several clues point toward a wave-state review prompt, but it should remain secondary until replay or manual context confirms it.",
    high: "Repeated review-confirmed wave-state evidence can support a stronger claim, but V1 Riot-only data should still stay cautious.",
    no_call:
      "The current data cannot observe the wave state directly, so this should stay a prompt rather than a coaching claim."
  },
  debugOnlyFields: [
    "wave suspicion traces",
    "replay-required flags",
    "position snapshot refs",
    "checkpoint correlation traces",
    "item timing traces",
    "confidence internals",
    "suppression traces",
    "contradiction traces",
    "owner-resolution traces"
  ]
} satisfies ConceptDefinition;
