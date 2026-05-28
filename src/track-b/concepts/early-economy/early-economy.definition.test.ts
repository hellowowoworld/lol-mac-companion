import { describe, expect, it } from "vitest";

import { earlyEconomySpec } from "./early-economy.definition";

describe("earlyEconomySpec", () => {
  it("uses the canonical early_economy concept ID", () => {
    expect(earlyEconomySpec.conceptId).toBe("early_economy");
  });

  it("includes V1 positive episodes", () => {
    expect(earlyEconomySpec.v1PositiveEpisodes).toEqual(
      expect.arrayContaining([
        "low_checkpoint_economy",
        "below_personal_baseline",
        "economy_deficit_persisted",
      ]),
    );
  });

  it("requires role-aware benchmark or comparable cohort hard gates", () => {
    expect(
      earlyEconomySpec.hardGates
        .roleAwareBenchmarkOrComparableCohortRequired,
    ).toBe(true);
    expect(
      earlyEconomySpec.hardGates
        .severeCheckpointOrPersistentDeficitRequired,
    ).toBe(true);
  });

  it("no-calls support/jungle mismatch and missing comparable benchmark", () => {
    expect(earlyEconomySpec.v1NoCallSignals).toEqual(
      expect.arrayContaining([
        "support/jungle without proper role-aware cohort",
        "missing comparable benchmark",
      ]),
    );
  });

  it("lists required stronger owner concepts", () => {
    expect(earlyEconomySpec.strongerOwnerConcepts).toEqual(
      expect.arrayContaining([
        "reset_tempo",
        "lane_stability",
        "death_timing",
        "objective_setup",
        "jungle_pressure",
        "objective_trade",
      ]),
    );
  });

  it("forbids overclaimed economy language", () => {
    const forbiddenClaims = earlyEconomySpec.forbiddenClaims.join(" ");

    expect(forbiddenClaims).toMatch(/farm better/i);
    expect(forbiddenClaims).toMatch(/got gapped/i);
    expect(forbiddenClaims).toMatch(/one game proves a pattern/i);
  });
});
