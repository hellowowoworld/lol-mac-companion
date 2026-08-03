import type { ConceptId } from "./concept.ids";
import type { NoCallReason } from "./no-call-reasons";

export type ConceptConflictFamily =
  | "objective_window"
  | "lane_phase"
  | "vision_and_fog"
  | "side_and_fight"
  | "lead_state"
  | "shutdown_bounty";

export type OwnerPrecedenceAction =
  | "prefer_owner"
  | "handoff"
  | "suppress"
  | "support_only"
  | "no_call_if_unresolved";

export interface OwnerPrecedenceRule {
  id: string;
  family: ConceptConflictFamily;
  concepts: ConceptId[];
  preferredOwner: ConceptId | null;
  action: OwnerPrecedenceAction;
  condition: string;
  rationale: string;
  secondaryTagCandidates: ConceptId[];
  noCallReason?: NoCallReason;
}

export interface LeadConversionOwnershipGuard {
  conceptId: "lead_conversion";
  shouldNotOwnSingleEventByDefault: boolean;
  strongOwnershipRequires: string[];
  singleEventPreferredOwners: ConceptId[];
  forbiddenInterpretations: string[];
}

export const ownerPrecedenceRules = [
  {
    id: "objective_setup_over_death_timing_when_objective_link_is_strong",
    family: "objective_window",
    concepts: ["objective_setup", "death_timing"],
    preferredOwner: "objective_setup",
    action: "handoff",
    condition:
      "A death is tightly linked to a contestable objective window and setup/readiness is the clearest supported explanation.",
    rationale:
      "The same death can be factual death timing, but the coaching owner should be objective_setup when the objective window is the stronger story.",
    secondaryTagCandidates: ["death_timing"],
    noCallReason: "objective_link_too_weak",
  },
  {
    id: "objective_setup_vs_vision_fog_prefers_specific_chain",
    family: "objective_window",
    concepts: ["objective_setup", "vision_fog"],
    preferredOwner: null,
    action: "no_call_if_unresolved",
    condition:
      "Objective approach death has both fog-region evidence and setup-window evidence, but neither chain is clearly stronger.",
    rationale:
      "The model should not force a fog or setup story when region confidence and objective readiness are both partial.",
    secondaryTagCandidates: ["death_timing"],
    noCallReason: "stronger_owner_concept",
  },
  {
    id: "objective_setup_vs_side_rotation_prefers_causal_window",
    family: "objective_window",
    concepts: ["objective_setup", "side_rotation"],
    preferredOwner: null,
    action: "no_call_if_unresolved",
    condition:
      "A player is side-lane absent near an objective, but side assignment, contestability, or objective setup responsibility is uncertain.",
    rationale:
      "Side absence and setup failure need clear ownership; otherwise the episode should be support-only or no-call.",
    secondaryTagCandidates: ["death_timing"],
    noCallReason: "side_assignment_uncertain",
  },
  {
    id: "objective_trade_suppresses_objective_setup_blame",
    family: "objective_window",
    concepts: ["objective_setup", "objective_trade"],
    preferredOwner: "objective_trade",
    action: "suppress",
    condition:
      "A meaningful, timely cross-map return explains the objective give or loss.",
    rationale:
      "A real positive objective trade should suppress failed-setup blame instead of becoming a negative objective_setup card.",
    secondaryTagCandidates: ["objective_setup"],
    noCallReason: "trade_value_uncertain",
  },
  {
    id: "objective_setup_vs_reset_tempo_prefers_clean_item_timing_when_spend_window_dominates",
    family: "objective_window",
    concepts: ["objective_setup", "reset_tempo"],
    preferredOwner: "reset_tempo",
    action: "handoff",
    condition:
      "Clean item-event evidence shows spend or return timing degraded objective readiness more directly than setup behavior.",
    rationale:
      "When item timing is the specific evidence, reset_tempo is a stronger owner than broad setup.",
    secondaryTagCandidates: ["objective_setup"],
    noCallReason: "item_event_anomaly",
  },
  {
    id: "objective_setup_vs_early_economy_prefers_output_state_when_checkpoint_gap_dominates",
    family: "objective_window",
    concepts: ["objective_setup", "early_economy"],
    preferredOwner: "early_economy",
    action: "handoff",
    condition:
      "Role-aware checkpoint deficits explain reduced objective readiness better than a discrete setup failure.",
    rationale:
      "Low readiness from earlier economy should not be mislabeled as a setup mistake.",
    secondaryTagCandidates: ["objective_setup"],
    noCallReason: "checkpoint_data_missing",
  },
  {
    id: "objective_setup_vs_fight_selection_prefers_absence_or_late_commitment_when_joinability_is_clean",
    family: "objective_window",
    concepts: ["objective_setup", "fight_selection"],
    preferredOwner: "fight_selection",
    action: "handoff",
    condition:
      "The objective fight was meaningful and joinable, and the supported issue is absence or late commitment rather than prep before the fight.",
    rationale:
      "Fight selection owns attendance/commitment; setup owns preparation/readiness before the window.",
    secondaryTagCandidates: ["objective_setup"],
    noCallReason: "fight_joinability_unknown",
  },
  {
    id: "lane_stability_vs_early_economy_prefers_lane_when_counterpart_pairing_is_reliable",
    family: "lane_phase",
    concepts: ["lane_stability", "early_economy"],
    preferredOwner: "lane_stability",
    action: "prefer_owner",
    condition:
      "Reliable opponent pairing shows the economy gap is specifically lane-relative.",
    rationale:
      "A lane-relative gap is more specific than global early economy output.",
    secondaryTagCandidates: ["early_economy"],
    noCallReason: "lane_opponent_uncertain",
  },
  {
    id: "death_timing_suppresses_lane_stability_when_first_swing_is_death",
    family: "lane_phase",
    concepts: ["lane_stability", "death_timing"],
    preferredOwner: "death_timing",
    action: "handoff",
    condition:
      "The first major lane swing is a clearly costly timed death rather than steady lane-state drift.",
    rationale:
      "The initial death timing should own when it is the specific supported cause of lane collapse.",
    secondaryTagCandidates: ["lane_stability"],
    noCallReason: "stronger_owner_concept",
  },
  {
    id: "jungle_pressure_suppresses_lane_stability_when_explicit_jungle_link_exists",
    family: "lane_phase",
    concepts: ["lane_stability", "jungle_pressure"],
    preferredOwner: "jungle_pressure",
    action: "handoff",
    condition:
      "Enemy jungler is explicitly linked to the lane-phase punish event as killer, assister, or event participant.",
    rationale:
      "Explicit jungle-linked pressure is more specific than general lane stability.",
    secondaryTagCandidates: ["lane_stability"],
    noCallReason: "jungle_link_evidence_missing",
  },
  {
    id: "draft_matchup_stays_context_when_lane_stability_has_current_match_evidence",
    family: "lane_phase",
    concepts: ["lane_stability", "draft_matchup"],
    preferredOwner: "lane_stability",
    action: "support_only",
    condition:
      "A single match has lane-state evidence but lacks repeated comparable matchup history.",
    rationale:
      "Draft matchup should remain context unless local comparable history supports trend ownership.",
    secondaryTagCandidates: ["draft_matchup"],
    noCallReason: "matchup_sample_too_small",
  },
  {
    id: "jungle_pressure_over_vision_fog_when_explicit_jungle_link_exists",
    family: "vision_and_fog",
    concepts: ["vision_fog", "jungle_pressure"],
    preferredOwner: "jungle_pressure",
    action: "handoff",
    condition:
      "The low-information death also has explicit enemy jungle involvement.",
    rationale:
      "Explicit jungle linkage is stronger than a general fog exposure hypothesis.",
    secondaryTagCandidates: ["vision_fog"],
    noCallReason: "jungle_link_evidence_missing",
  },
  {
    id: "vision_fog_vs_death_timing_prefers_fog_when_region_exposure_is_specific",
    family: "vision_and_fog",
    concepts: ["vision_fog", "death_timing"],
    preferredOwner: "vision_fog",
    action: "prefer_owner",
    condition:
      "The death occurred in a reliable fog-region bucket and timing alone is less specific.",
    rationale:
      "Region-specific low-information exposure is more actionable than generic death timing when the region evidence is clean.",
    secondaryTagCandidates: ["death_timing"],
    noCallReason: "death_region_uncertain",
  },
  {
    id: "teamfight_positioning_requires_replay_over_vision_fog_in_dense_fights",
    family: "vision_and_fog",
    concepts: ["vision_fog", "teamfight_positioning"],
    preferredOwner: null,
    action: "no_call_if_unresolved",
    condition:
      "The death happened inside dense fight execution where spacing or target access may be the real issue.",
    rationale:
      "Dense fights should not be forced into fog claims without replay evidence.",
    secondaryTagCandidates: ["vision_fog"],
    noCallReason: "teamfight_positioning_requires_replay",
  },
  {
    id: "side_rotation_over_fight_selection_when_side_assignment_is_primary",
    family: "side_and_fight",
    concepts: ["side_rotation", "fight_selection"],
    preferredOwner: "side_rotation",
    action: "handoff",
    condition:
      "The main supported issue is side-lane assignment or overstay before the fight, not commitment once the fight was joinable.",
    rationale:
      "Side rotation owns assignment/collapse timing; fight selection owns attendance or commitment to meaningful joinable fights.",
    secondaryTagCandidates: ["fight_selection"],
    noCallReason: "side_assignment_uncertain",
  },
  {
    id: "objective_trade_suppresses_side_rotation_blame",
    family: "side_and_fight",
    concepts: ["side_rotation", "objective_trade"],
    preferredOwner: "objective_trade",
    action: "suppress",
    condition:
      "Side-lane absence coincides with a meaningful cross-map objective or structure return.",
    rationale:
      "A valuable trade should suppress side-rotation blame.",
    secondaryTagCandidates: ["side_rotation"],
    noCallReason: "trade_value_uncertain",
  },
  {
    id: "objective_setup_over_side_rotation_when_setup_duty_is_clean",
    family: "side_and_fight",
    concepts: ["side_rotation", "objective_setup"],
    preferredOwner: "objective_setup",
    action: "handoff",
    condition:
      "Objective setup responsibility and contestability are clear enough that side position is only the supporting context.",
    rationale:
      "If the supported story is setup readiness, objective_setup should own.",
    secondaryTagCandidates: ["side_rotation"],
    noCallReason: "contestability_unknown",
  },
  {
    id: "death_timing_over_side_rotation_when_punish_death_is_primary",
    family: "side_and_fight",
    concepts: ["side_rotation", "death_timing"],
    preferredOwner: "death_timing",
    action: "handoff",
    condition:
      "The side-lane episode is primarily a costly punish death rather than assignment timing.",
    rationale:
      "When the death timing is the strongest supported hinge, side_rotation should be a tag.",
    secondaryTagCandidates: ["side_rotation"],
    noCallReason: "stronger_owner_concept",
  },
  {
    id: "play_behind_suppresses_side_rotation_when_contest_was_unreasonable",
    family: "side_and_fight",
    concepts: ["side_rotation", "play_behind"],
    preferredOwner: "play_behind",
    action: "handoff",
    condition:
      "The team or player was confirmed behind and the side/objective decision was a lower-risk response rather than a clear rotation miss.",
    rationale:
      "Behind-state management should own when contesting or grouping was not clearly reasonable.",
    secondaryTagCandidates: ["side_rotation"],
    noCallReason: "weakside_or_tradeoff_possible",
  },
  {
    id: "fight_selection_vs_teamfight_positioning_requires_replay_for_execution",
    family: "side_and_fight",
    concepts: ["fight_selection", "teamfight_positioning"],
    preferredOwner: "fight_selection",
    action: "prefer_owner",
    condition:
      "The fight was meaningful and joinable, and the supported issue is absence or lateness rather than in-fight spacing.",
    rationale:
      "Fight selection owns attendance/commitment; positioning or target execution needs replay support.",
    secondaryTagCandidates: ["teamfight_positioning"],
    noCallReason: "teamfight_positioning_requires_replay",
  },
  {
    id: "shutdown_handling_over_lead_conversion_for_single_explicit_shutdown",
    family: "lead_state",
    concepts: ["lead_conversion", "shutdown_handling"],
    preferredOwner: "shutdown_handling",
    action: "handoff",
    condition:
      "A single explicit shutdown event with shutdownBounty > 0 is the hinge of the window.",
    rationale:
      "Lead conversion should not disguise a specific shutdown-handling episode.",
    secondaryTagCandidates: ["lead_conversion"],
    noCallReason: "shutdown_link_required",
  },
  {
    id: "objective_setup_over_lead_conversion_for_single_setup_failure",
    family: "lead_state",
    concepts: ["lead_conversion", "objective_setup"],
    preferredOwner: "objective_setup",
    action: "handoff",
    condition:
      "A single preparation or readiness failure dominates the ahead-state window.",
    rationale:
      "Lead conversion should require multi-window patterns, not absorb one setup failure.",
    secondaryTagCandidates: ["lead_conversion"],
    noCallReason: "objective_link_too_weak",
  },
  {
    id: "death_timing_over_lead_conversion_for_single_punish_death",
    family: "lead_state",
    concepts: ["lead_conversion", "death_timing"],
    preferredOwner: "death_timing",
    action: "handoff",
    condition:
      "A single punish death is the clear supported hinge of the lead loss.",
    rationale:
      "Death timing should own a discrete death hinge; lead_conversion needs repeated aligned ahead-state costs.",
    secondaryTagCandidates: ["lead_conversion"],
    noCallReason: "stronger_owner_concept",
  },
  {
    id: "objective_trade_suppresses_lead_conversion_blame",
    family: "lead_state",
    concepts: ["lead_conversion", "objective_trade"],
    preferredOwner: "objective_trade",
    action: "suppress",
    condition:
      "A positive objective trade explains the window that might otherwise look like a failed conversion.",
    rationale:
      "A meaningful trade should block disguised lead-throw framing.",
    secondaryTagCandidates: ["lead_conversion"],
    noCallReason: "trade_value_uncertain",
  },
  {
    id: "play_behind_over_lead_conversion_when_team_context_is_behind",
    family: "lead_state",
    concepts: ["lead_conversion", "play_behind"],
    preferredOwner: "play_behind",
    action: "handoff",
    condition:
      "The player may be ahead, but team shape indicates a broader behind-state response is the safer owner.",
    rationale:
      "Player-ahead/team-behind shapes should not automatically become lead conversion blame.",
    secondaryTagCandidates: ["lead_conversion"],
    noCallReason: "player_link_missing_for_negative_card",
  },
  {
    id: "objective_setup_over_shutdown_handling_when_setup_chain_is_stronger",
    family: "shutdown_bounty",
    concepts: ["shutdown_handling", "objective_setup"],
    preferredOwner: "objective_setup",
    action: "handoff",
    condition:
      "An explicit shutdown occurs, but the stronger supported explanation is the pre-objective setup chain.",
    rationale:
      "Shutdown evidence can be secondary when objective setup is the actual owner.",
    secondaryTagCandidates: ["shutdown_handling"],
    noCallReason: "stronger_owner_concept",
  },
  {
    id: "shutdown_handling_over_death_timing_when_explicit_bounty_transfer_is_hinge",
    family: "shutdown_bounty",
    concepts: ["shutdown_handling", "death_timing"],
    preferredOwner: "shutdown_handling",
    action: "handoff",
    condition:
      "The death timing matters because it transferred an explicit shutdown bounty with consequence.",
    rationale:
      "Explicit shutdown linkage is more specific than general costly death timing.",
    secondaryTagCandidates: ["death_timing"],
    noCallReason: "shutdown_link_required",
  },
  {
    id: "play_behind_over_shutdown_handling_when_behind_state_management_is_stronger",
    family: "shutdown_bounty",
    concepts: ["shutdown_handling", "play_behind"],
    preferredOwner: "play_behind",
    action: "handoff",
    condition:
      "Shutdown evidence exists, but the current card is really about confirmed behind-state management after the event.",
    rationale:
      "Behind-state response should own when shutdown linkage is not the current coaching hinge.",
    secondaryTagCandidates: ["shutdown_handling"],
    noCallReason: "stronger_owner_concept",
  },
] as const satisfies readonly OwnerPrecedenceRule[];

export const leadConversionOwnershipGuard = {
  conceptId: "lead_conversion",
  shouldNotOwnSingleEventByDefault: true,
  strongOwnershipRequires: [
    "multi-window ahead-state cost evidence",
    "repeated aligned ahead-state cost patterns",
    "clear player linkage for negative cards",
    "no stronger single-event owner"
  ],
  singleEventPreferredOwners: [
    "shutdown_handling",
    "objective_setup",
    "death_timing",
    "objective_trade",
    "play_behind"
  ],
  forbiddenInterpretations: [
    "Do not turn one isolated swing into lead_conversion by default.",
    "Do not disguise shutdown handling as lead conversion.",
    "Do not disguise a setup failure as lead conversion.",
    "Do not frame positive objective trades as failed conversion.",
    "Do not use lead_conversion as a you-threw concept."
  ],
} satisfies LeadConversionOwnershipGuard;

export function getOwnerPrecedenceRulesForConcept(
  conceptId: ConceptId,
): OwnerPrecedenceRule[] {
  return ownerPrecedenceRules.filter((rule) =>
    (rule.concepts as readonly ConceptId[]).includes(conceptId),
  );
}

export function findOwnerPrecedenceRule(
  ruleId: string,
): OwnerPrecedenceRule | undefined {
  return ownerPrecedenceRules.find((rule) => rule.id === ruleId);
}
