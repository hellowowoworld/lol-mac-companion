export const relationTemplateIds = [
  "death_timing_to_map_punish_window",
  "pre_objective_death_to_missed_setup",
  "missed_setup_to_objective_disadvantage",
  "checkpoint_deficit_to_delayed_item_timing",
  "economy_deficit_to_lower_objective_readiness",
  "objective_trade_suppresses_setup_blame",
  "side_absence_to_objective_loss_without_trade",
  "absence_from_joinable_objective_fight_to_fight_selection",
  "explicit_shutdown_link_to_map_consequence",
  "behind_state_to_lower_risk_tolerance",
  "lead_state_to_shutdown_risk",
  "fog_region_death_to_low_information_exposure",
  "explicit_jungle_link_to_lane_punish",
  "lane_checkpoint_gap_to_stability_review",
  "matchup_context_to_review_tag",
] as const;

export type RelationTemplateId = (typeof relationTemplateIds)[number];
