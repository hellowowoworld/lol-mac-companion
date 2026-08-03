import { describe, expect, it } from "vitest";

import {
  findOwnerPrecedenceRule,
  getOwnerPrecedenceRulesForConcept,
  leadConversionOwnershipGuard,
  ownerPrecedenceRules,
} from "./owner-precedence";

describe("concept owner precedence metadata", () => {
  it("contains conflict metadata for key objective setup precedence families", () => {
    const ruleIds = ownerPrecedenceRules.map((rule) => rule.id);

    expect(ruleIds).toEqual(
      expect.arrayContaining([
        "objective_setup_over_death_timing_when_objective_link_is_strong",
        "objective_setup_vs_vision_fog_prefers_specific_chain",
        "objective_setup_vs_side_rotation_prefers_causal_window",
        "objective_trade_suppresses_objective_setup_blame",
        "objective_setup_vs_reset_tempo_prefers_clean_item_timing_when_spend_window_dominates",
        "objective_setup_vs_early_economy_prefers_output_state_when_checkpoint_gap_dominates",
        "objective_setup_vs_fight_selection_prefers_absence_or_late_commitment_when_joinability_is_clean",
      ]),
    );
  });

  it("contains lane, vision, side, fight, lead, and shutdown conflict families", () => {
    const families = new Set(ownerPrecedenceRules.map((rule) => rule.family));

    expect(families).toEqual(
      new Set([
        "objective_window",
        "lane_phase",
        "vision_and_fog",
        "side_and_fight",
        "lead_state",
        "shutdown_bounty",
      ]),
    );
  });

  it("can find rules by concept and id", () => {
    expect(getOwnerPrecedenceRulesForConcept("lead_conversion").length).toBeGreaterThan(0);
    expect(
      findOwnerPrecedenceRule("shutdown_handling_over_lead_conversion_for_single_explicit_shutdown")
        ?.preferredOwner,
    ).toBe("shutdown_handling");
  });

  it("encodes side rotation versus fight selection precedence", () => {
    const rule = findOwnerPrecedenceRule(
      "side_rotation_over_fight_selection_when_side_assignment_is_primary",
    );

    expect(rule?.concepts).toEqual(expect.arrayContaining(["side_rotation", "fight_selection"]));
    expect(rule?.preferredOwner).toBe("side_rotation");
    expect(rule?.noCallReason).toBe("side_assignment_uncertain");
  });

  it("encodes meaningful objective trade as suppression for setup or side blame", () => {
    expect(
      findOwnerPrecedenceRule("objective_trade_suppresses_objective_setup_blame")?.action,
    ).toBe("suppress");
    expect(findOwnerPrecedenceRule("objective_trade_suppresses_side_rotation_blame")?.action).toBe(
      "suppress",
    );
  });

  it("makes lead_conversion defer in obvious single-event cases", () => {
    expect(leadConversionOwnershipGuard.shouldNotOwnSingleEventByDefault).toBe(true);
    expect(leadConversionOwnershipGuard.singleEventPreferredOwners).toEqual(
      expect.arrayContaining([
        "shutdown_handling",
        "objective_setup",
        "death_timing",
        "objective_trade",
        "play_behind",
      ]),
    );
    expect(leadConversionOwnershipGuard.strongOwnershipRequires.join(" ")).toMatch(
      /multi-window|repeated/,
    );
  });
});
