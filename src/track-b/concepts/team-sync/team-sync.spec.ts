import type { ConceptDefinition } from "../concept.types";

export const teamSyncSpec = {
  conceptId: "team_sync",
  displayName: "Team Sync",
  description:
    "Provides support or review-prompt context for player spend or arrival timing relative to team windows. It is broader than reset_tempo, narrower than team blame, and structurally limited by missing cooldown, mana, and TP certainty.",
  ownerGrade: false,
  requiresTimeline: true,
  includes: [
    "Support-only shared-window alignment context.",
    "Review-prompt framing when allies reset or arrive and player timing is clearly out of sync.",
    "Player timing compared to team timing rather than only self-baseline.",
    "Spend or arrival alignment support for reset_tempo, objective_setup, side_rotation, or fight_selection.",
    "Conservative team-shape context when available."
  ],
  excludes: [
    "Cooldown claims from public post-game Riot data.",
    "Mana claims from public post-game Riot data.",
    "Team should have waited claims.",
    "Exact teleport duty logic.",
    "Hard owner-grade claims from weak evidence.",
    "Teammate blame."
  ],
  ownerRule:
    "team_sync should remain support-only or review-prompt-first in V1; it should defer to reset_tempo, objective_setup, side_rotation, or fight_selection when those concepts have clearer individual evidence.",
  deferTo: ["reset_tempo", "objective_setup", "side_rotation", "fight_selection"],
  secondaryTagCandidates: ["reset_tempo", "objective_setup", "side_rotation", "fight_selection"],
  requiredEvidenceAtoms: ["fight_joinability", "objective_timestamp", "timeline_quality_flag"],
  supportingEvidenceAtoms: [
    "item_purchase_timing",
    "item_purchase_quality",
    "side_assignment",
    "position_snapshot_quality",
    "objective_result",
    "team_relative_state",
    "player_relative_state"
  ],
  weakeningEvidenceAtoms: ["item_purchase_quality", "position_snapshot_quality", "fight_joinability"],
  derivedEpisodeTypes: [
    "late_rotation_to_fight",
    "objective_fight_absence",
    "objective_lost_after_death",
    "objective_given_no_trade"
  ],
  relationTemplateIds: [
    "absence_from_joinable_objective_fight_to_fight_selection",
    "missed_setup_to_objective_disadvantage",
    "checkpoint_deficit_to_delayed_item_timing",
    "side_absence_to_objective_loss_without_trade"
  ],
  noCallReasons: [
    "fight_joinability_unknown",
    "teamfight_positioning_requires_replay",
    "item_event_anomaly",
    "held_gold_untrusted",
    "stronger_owner_concept",
    "timeline_quality_low"
  ],
  forbiddenClaims: [
    "your team should have waited",
    "cooldowns were not ready",
    "mana was not ready",
    "team diff",
    "bad macro",
    "you ignored your team",
    "exact TP duty"
  ],
  trendLabels: ["single_match", "recent_trend", "improvement_check", "connected_issue"],
  implementationBoundary: {
    v1: [
      "Use support-only shared-window alignment context.",
      "Use review-prompt framing when allies reset or arrive and player timing is clearly out of sync.",
      "Compare player timing to team timing, not just self-baseline.",
      "Defer owner-grade claims to reset_tempo, objective_setup, side_rotation, or fight_selection when those are clearer.",
      "Keep team_sync more conservative than reset_tempo and objective_setup."
    ],
    v1_5: [
      "Improve team-window alignment context when spend and arrival evidence are cleaner.",
      "Use team-shape context to distinguish player timing from broader team timing."
    ],
    v2: [
      "Use replay, live-client, or manual context for cooldown, mana, TP, and exact coordinated timing."
    ],
    deferAvoid: [
      "Do not claim cooldown or mana readiness from public post-game data.",
      "Do not say the team should have waited.",
      "Do not make exact TP duty claims.",
      "Do not make hard owner-grade claims from weak evidence.",
      "Do not blame teammates."
    ]
  },
  userFacingWordingTemplates: {
    low: "Team timing may be worth reviewing, but the evidence should stay support-only.",
    medium:
      "The shared window suggests player timing may have been out of sync with team arrival or spend timing, but this is still a review prompt.",
    high: "Repeated confirmed alignment windows could support a stronger team-sync review, but V1 evidence should remain cautious.",
    no_call:
      "Team timing context exists, but cooldown, mana, role duty, or joinability is too uncertain for a team-sync claim."
  },
  debugOnlyFields: [
    "shared-window alignment traces",
    "spend timing traces",
    "arrival timing traces",
    "team-shape context traces",
    "cooldown/mana unavailable flags",
    "TP duty uncertainty flags",
    "confidence internals",
    "suppression traces",
    "owner-resolution traces"
  ]
} satisfies ConceptDefinition;
