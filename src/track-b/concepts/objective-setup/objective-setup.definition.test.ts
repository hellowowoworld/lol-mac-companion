import { describe, expect, it } from "vitest";

import { objectiveSetupSpec } from "./objective-setup.definition";

describe("objectiveSetupSpec", () => {
  it("uses the canonical objective_setup concept ID", () => {
    expect(objectiveSetupSpec.conceptId).toBe("objective_setup");
  });

  it("includes V1 positive episodes", () => {
    expect(objectiveSetupSpec.v1PositiveEpisodes).toEqual(
      expect.arrayContaining([
        "pre_objective_death",
        "objective_lost_after_death",
      ]),
    );
  });

  it("models objective_traded_with_value as weakening, not positive", () => {
    expect(objectiveSetupSpec.v1WeakeningEpisodes).toContain(
      "objective_traded_with_value",
    );
    expect(objectiveSetupSpec.v1PositiveEpisodes).not.toContain(
      "objective_traded_with_value",
    );
  });

  it("includes objective_given_no_trade as a guarded V1 positive episode", () => {
    expect(objectiveSetupSpec.v1GuardedPositiveEpisodes).toContain(
      "objective_given_no_trade",
    );
  });

  it("keeps later episodes out of V1", () => {
    expect(objectiveSetupSpec.laterEpisodes).toEqual(
      expect.arrayContaining([
        "late_arrival",
        "late_reset_missed_window",
        "contested_while_resource_poor",
        "setup_improvement",
      ]),
    );
  });

  it("includes required no-call reasons", () => {
    expect(objectiveSetupSpec.noCallReasons).toEqual(
      expect.arrayContaining([
        "contestability_unknown",
        "meaningful_trade_more_likely",
        "impossible_or_unreasonable_contest",
        "objective_link_too_weak",
      ]),
    );
  });

  it("includes required secondary tag candidates", () => {
    expect(objectiveSetupSpec.secondaryTagCandidates).toEqual(
      expect.arrayContaining([
        "death_timing",
        "vision_fog",
        "side_rotation",
        "objective_trade",
        "reset_tempo",
        "early_economy",
        "fight_selection",
      ]),
    );
  });

  it("includes stronger owner concepts", () => {
    expect(objectiveSetupSpec.strongerOwnerConcepts).toEqual(
      expect.arrayContaining([
        "objective_trade",
        "fight_selection",
        "death_timing",
        "side_rotation",
        "vision_fog",
        "reset_tempo",
        "early_economy",
      ]),
    );
  });

  it("requires medium confidence or better for V1 product-facing owner cards", () => {
    expect(objectiveSetupSpec.surfaceGate.v1OwnerCardMinimumConfidence).toBe(
      "medium",
    );
    expect(objectiveSetupSpec.surfaceGate.productFacingOwnerCards).toContain(
      "medium confidence or better",
    );
    expect(objectiveSetupSpec.surfaceGate.lowConfidenceBehavior).toContain(
      "internal",
    );
  });

  it("defines setup, ready, and trade windows", () => {
    expect(objectiveSetupSpec.operationalDefaults.setupWindowsSeconds).toMatchObject({
      dragon: { beforeObjective: 90, afterObjective: 15 },
      herald: { beforeObjective: 90, afterObjective: 15 },
      baron: { beforeObjective: 105, afterObjective: 20 },
      elder: { beforeObjective: 105, afterObjective: 20 },
    });
    expect(objectiveSetupSpec.operationalDefaults.readyWindowSeconds).toEqual({
      startsBeforeObjective: 45,
      endsBeforeObjective: 5,
    });
    expect(objectiveSetupSpec.operationalDefaults.tradeWindowSeconds).toEqual({
      beforeObjective: 20,
      afterObjective: 75,
    });
  });

  it("defines presence and readiness status values", () => {
    expect(objectiveSetupSpec.presenceStatusValues).toEqual(
      expect.arrayContaining([
        "event_present",
        "frame_present",
        "not_present",
        "unknown",
      ]),
    );
    expect(objectiveSetupSpec.readinessStatusValues).toEqual(
      expect.arrayContaining(["ready", "partly_ready", "unready", "unknown"]),
    );
  });

  it("forbids causality, throw, macro, map awareness, and always-contest claims", () => {
    expect(objectiveSetupSpec.forbiddenClaims).toEqual(
      expect.arrayContaining([
        "Do not say you threw.",
        "Do not say bad macro.",
        "Do not say bad map awareness.",
        "Do not say you should always contest.",
        "Do not say your death caused the objective loss.",
      ]),
    );
  });

  it("does not include HP/mana readiness in V1 implementation", () => {
    expect(objectiveSetupSpec.implementationBoundary.v1.join(" ")).not.toMatch(
      /hp|mana/i,
    );
    expect(
      objectiveSetupSpec.operationalDefaults.hpManaReadiness
        .publicRiotMatchTimelineData,
    ).toBe("forbidden");
  });

  it("keeps confidence math and raw event internals debug-only", () => {
    expect(objectiveSetupSpec.debugOnlyFields).toEqual(
      expect.arrayContaining([
        "raw event IDs",
        "raw timeline payloads",
        "confidence math internals",
      ]),
    );
  });
});
