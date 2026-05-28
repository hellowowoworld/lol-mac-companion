import type { ConceptId } from "../concept.types";

type ConfidenceLevel = "low" | "medium" | "high";
type WaveStateEpisode =
  | "lane_exit_tax"
  | "wave_state_uncertain_no_call"
  | "suspected_bad_recall_wave_prompt"
  | "suspected_bad_roam_wave_prompt"
  | "replay_confirmed_wave_mismanagement"
  | "manual_confirmed_wave_state"
  | "improvement_check_with_replay_contract";
type WaveStateNoCallReason =
  | "wave_state_not_observable"
  | "lane_opponent_uncertain"
  | "stronger_owner_concept"
  | "sample_too_small"
  | "patch_context_mismatch";

type WaveStateOwnerConcept = ConceptId | "no_call";

type WaveStateConceptSpec = {
  conceptId: "wave_state";
  displayName: string;
  definition: string;
  includes: string[];
  excludes: string[];
  ownerRule: string;
  surfaceGate: {
    ownerGradeV1: false;
    surface: "secondary_tag_only";
    productFacingOwnerCards: "forbidden_in_v1";
    replayPromptAllowed: true;
  };
  hardGates: {
    ownerGradeV1: false;
    secondaryTagOnlyOrReplayPrompt: true;
    exactWaveClaimsFromRiotDataAllowed: false;
    replayOrManualConfirmationRequiredForOwnerGrade: true;
  };
  secondaryTagCandidates: WaveStateOwnerConcept[];
  strongerOwnerConcepts: WaveStateOwnerConcept[];
  suppressionRules: string[];
  ownerHandoffRules: string[];
  requiredEvidenceAtoms: string[];
  supportingEvidenceAtoms: string[];
  weakeningEvidenceAtoms: string[];
  v1PositiveEpisodes: WaveStateEpisode[];
  v1GuardedPositiveEpisodes: WaveStateEpisode[];
  v1SupportOnlySignals: string[];
  v1PromptEpisodes: WaveStateEpisode[];
  v1NoCallSignals: string[];
  v1WeakeningEpisodes: WaveStateEpisode[];
  laterEpisodes: WaveStateEpisode[];
  relationTemplateIds: string[];
  noCallReasons: WaveStateNoCallReason[];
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

export const waveStateSpec = {
  conceptId: "wave_state",
  displayName: "Wave state",
  definition:
    "wave_state is a hypothesis about lane-state cost from leaving, recalling, or roaming on a poor wave. From Riot data alone, it is secondary-tag-only or review-prompt only and must not own V1 coaching cards.",
  includes: [
    "Replay/manual review prompts about lane exit tax.",
    "Suspected recall or roam wave issues when framed as uncertainty.",
    "Secondary tags that explain why early economy, reset tempo, or lane stability may need review.",
  ],
  excludes: [
    "Owner-grade V1 coaching cards from Riot data alone.",
    "Exact freeze, crash, bounce, cannon timing, or slow-push claims from Riot data alone.",
    "Direct you mismanaged wave claims.",
    "Generic manage waves better coaching.",
  ],
  ownerRule:
    "wave_state does not own V1 cards from Riot data alone; it stays secondary-tag-only or becomes a replay/manual review prompt until replay or manual confirmation exists.",
  surfaceGate: {
    ownerGradeV1: false,
    surface: "secondary_tag_only",
    productFacingOwnerCards: "forbidden_in_v1",
    replayPromptAllowed: true,
  },
  hardGates: {
    ownerGradeV1: false,
    secondaryTagOnlyOrReplayPrompt: true,
    exactWaveClaimsFromRiotDataAllowed: false,
    replayOrManualConfirmationRequiredForOwnerGrade: true,
  },
  secondaryTagCandidates: [
    "early_economy",
    "reset_tempo",
    "lane_stability",
    "side_rotation",
    "no_call",
  ],
  strongerOwnerConcepts: [
    "early_economy",
    "reset_tempo",
    "lane_stability",
    "side_rotation",
    "no_call",
  ],
  suppressionRules: [
    "Suppress owner-grade wave_state for any Riot-data-only claim.",
    "No-call exact freeze, crash, bounce, cannon timing, or slow-push claims without replay/manual confirmation.",
    "Hand off to early_economy or reset_tempo when only checkpoint or purchase timing output is measurable.",
  ],
  ownerHandoffRules: [
    "Hand off to early_economy when the measurable evidence is only checkpoint output.",
    "Hand off to reset_tempo when the measurable evidence is purchase or return timing.",
    "Hand off to lane_stability when broader lane playability evidence owns.",
    "Hand off to side_rotation when movement assignment is the better supported explanation.",
  ],
  requiredEvidenceAtoms: [
    "replay_or_manual_wave_confirmation_for_owner_grade",
  ],
  supportingEvidenceAtoms: [
    "lane_exit_timing",
    "recall_or_roam_timing_hint",
    "cs_drop_after_exit",
    "manual_wave_context",
    "replay_wave_state_context",
  ],
  weakeningEvidenceAtoms: [
    "wave_state_not_observable",
    "riot_data_only",
    "lane_opponent_uncertain",
    "stronger_owner_concept_supported",
  ],
  v1PositiveEpisodes: [],
  v1GuardedPositiveEpisodes: [],
  v1SupportOnlySignals: [
    "lane_exit_tax",
    "wave_state_uncertain_no_call",
    "suspected_bad_recall_wave_prompt",
    "suspected_bad_roam_wave_prompt",
  ],
  v1PromptEpisodes: [
    "lane_exit_tax",
    "wave_state_uncertain_no_call",
    "suspected_bad_recall_wave_prompt",
    "suspected_bad_roam_wave_prompt",
  ],
  v1NoCallSignals: [
    "any owner-grade wave claim from Riot data alone",
    "exact freeze/crash/bounce/slow-push claims",
    "wave_state_not_observable",
    "direct you mismanaged wave claim",
  ],
  v1WeakeningEpisodes: ["wave_state_uncertain_no_call"],
  laterEpisodes: [
    "replay_confirmed_wave_mismanagement",
    "manual_confirmed_wave_state",
    "improvement_check_with_replay_contract",
  ],
  relationTemplateIds: [
    "lane_exit_tax_to_economy_prompt",
    "suspected_recall_wave_to_replay_prompt",
    "wave_uncertainty_hands_off_to_measurable_owner",
  ],
  noCallReasons: [
    "wave_state_not_observable",
    "lane_opponent_uncertain",
    "stronger_owner_concept",
    "sample_too_small",
    "patch_context_mismatch",
  ],
  userFacingWordingTemplates: {
    low:
      "Wave state may be worth checking in replay, but Riot data alone cannot support this as the review owner.",
    medium:
      "A lane-state review prompt is reasonable, but it should stay secondary until replay or manual context confirms it.",
    high:
      "Wave state should only reach high confidence with replay or manual confirmation, not Riot data alone.",
  },
  debugOnlyFields: [
    "lane exit timestamp",
    "recall or roam timing hint",
    "cs delta after lane exit",
    "wave inference trace",
    "replay/manual confirmation source",
    "owner suppression reason codes",
    "confidence math internals",
  ],
  forbiddenClaims: [
    "Do not say manage waves better.",
    "Do not say you mismanaged the wave.",
    "Do not say you recalled on a bad wave.",
    "Do not say you should always crash before roaming.",
    "Do not claim freeze, crash, bounce, cannon timing, or slow-push from Riot data alone.",
    "Do not say bad macro.",
    "Do not say this one game proves a pattern.",
  ],
  implementationBoundary: {
    v1: [
      "No owner-grade wave_state cards.",
      "Secondary-tag-only or replay/manual prompt only.",
      "Use lane_exit_tax and suspected recall/roam wave issues only as prompts.",
    ],
    v1_5: [
      "Manual context can strengthen review prompts.",
      "Replay-linked notes can prepare future owner-grade evidence.",
    ],
    v2: [
      "Replay-confirmed wave mismanagement.",
      "Manual-confirmed wave state.",
      "Improvement checks with replay contract.",
    ],
    deferAvoid: [
      "Never claim freeze/crash/bounce/cannon timing/slow-push from Riot data alone.",
      "Do not surface direct you mismanaged wave claims from Riot data alone.",
      "Do not create V1 owner-grade wave_state cards.",
    ],
  },
} satisfies WaveStateConceptSpec;
