import type { ConceptDefinition } from "../concept.types";

export const focusAdherenceSpec = {
  conceptId: "focus_adherence",
  displayName: "Focus Adherence",
  description:
    "Meta-review concept for whether a previously surfaced review target shows measurable movement in later comparable games. It is not a one-match gameplay-cause concept.",
  ownerGrade: true,
  requiresTimeline: false,
  includes: [
    "Tracked review target or prior focus contract.",
    "Comparable before and after sample windows.",
    "Movement or no-movement framing without effort inference.",
    "Trend-only ownership.",
    "Support for later review UX and improvement checks.",
    "Underlying gameplay concept tags when a focus target is being tracked."
  ],
  excludes: [
    "You ignored coaching claims.",
    "You were unfocused claims.",
    "Mental-state claims.",
    "One-match ownership.",
    "Generic blame for lack of improvement.",
    "Replacing the underlying gameplay concept."
  ],
  ownerRule:
    "focus_adherence owns only as product-level meta review when an explicit prior focus contract exists and comparable before/after windows show movement or no movement without inferring effort, mindset, or caring.",
  deferTo: [
    "death_timing",
    "objective_setup",
    "early_economy",
    "play_behind",
    "fight_selection",
    "lead_conversion",
    "shutdown_handling"
  ],
  secondaryTagCandidates: [
    "death_timing",
    "objective_setup",
    "early_economy",
    "play_behind",
    "fight_selection",
    "lead_conversion",
    "shutdown_handling"
  ],
  requiredEvidenceAtoms: ["match_id", "cohort_context", "patch_version"],
  supportingEvidenceAtoms: [
    "death_timestamp",
    "objective_timestamp",
    "checkpoint_cs_10",
    "checkpoint_gold_10",
    "fight_joinability",
    "player_relative_state",
    "team_relative_state"
  ],
  weakeningEvidenceAtoms: ["patch_version", "cohort_context", "malformed_match_flag"],
  derivedEpisodeTypes: [
    "pre_objective_death",
    "low_checkpoint_economy",
    "objective_fight_absence",
    "play_behind_state",
    "shutdown_death"
  ],
  relationTemplateIds: [
    "pre_objective_death_to_missed_setup",
    "checkpoint_deficit_to_delayed_item_timing",
    "absence_from_joinable_objective_fight_to_fight_selection",
    "behind_state_to_lower_risk_tolerance",
    "explicit_shutdown_link_to_map_consequence"
  ],
  noCallReasons: [
    "sample_too_small",
    "patch_context_mismatch",
    "explicit_event_link_missing",
    "malformed_match_flag",
    "stronger_owner_concept",
    "player_link_missing_for_negative_card"
  ],
  forbiddenClaims: [
    "you ignored coaching",
    "you were unfocused",
    "you did not care",
    "mental-state claims",
    "one match proves you ignored the focus",
    "generic blame for lack of improvement"
  ],
  trendLabels: ["recent_trend", "improvement_check", "stubborn_issue"],
  implementationBoundary: {
    v1: [
      "Require tracked review target or prior focus contract.",
      "Require comparable before and after sample logic.",
      "Use movement or no-movement framing without effort inference.",
      "Use trend-only ownership.",
      "Support later review UX and improvement checks.",
      "Tag the underlying gameplay concept rather than replacing it."
    ],
    v1_5: [
      "Improve comparable-window selection and focus contract tracking.",
      "Separate noisy patch or role changes from true movement/no-movement evidence."
    ],
    v2: [
      "Use richer product-state history and user-confirmed goals to support review planning."
    ],
    deferAvoid: [
      "Do not say the player ignored coaching.",
      "Do not infer focus, effort, mindset, or caring from stats.",
      "Do not own one-match gameplay causes.",
      "Do not replace the underlying gameplay concept."
    ]
  },
  userFacingWordingTemplates: {
    low: "A previous focus exists, but the follow-up sample is too thin to judge movement.",
    medium:
      "Comparable follow-up games show measurable movement against the prior focus target, without implying effort or mindset.",
    high: "A clear before/after window shows repeated movement against the tracked focus target across comparable games.",
    no_call:
      "Without a prior focus contract and comparable follow-up sample, this should not become a focus-adherence claim."
  },
  debugOnlyFields: [
    "focus-contract refs",
    "product-state refs",
    "before/after comparison traces",
    "sample-size gates",
    "patch contamination flags",
    "underlying concept tag trace",
    "confidence internals",
    "contradiction traces",
    "owner-resolution traces"
  ]
} satisfies ConceptDefinition;
