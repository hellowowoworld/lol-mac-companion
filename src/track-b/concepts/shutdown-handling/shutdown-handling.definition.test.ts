import { describe, expect, it } from "vitest";

import { shutdownHandlingSpec } from "./shutdown-handling.definition";

describe("shutdownHandlingSpec", () => {
  it("uses the canonical shutdown_handling concept ID", () => {
    expect(shutdownHandlingSpec.conceptId).toBe("shutdown_handling");
  });

  it("requires explicit shutdown linkage in the hard ownership gate", () => {
    expect(shutdownHandlingSpec.hardOwnershipGate.explicitShutdownLinkRequired).toBe(true);
    expect(shutdownHandlingSpec.hardOwnershipGate.explicitShutdownLinkDefinition).toMatch(
      /shutdownBounty > 0/i,
    );
  });

  it("requires consequence or repeated explicit comparable history", () => {
    expect(
      shutdownHandlingSpec.hardOwnershipGate
        .consequenceOrRepeatedExplicitHistoryRequired,
    ).toBe(true);
  });

  it("includes V1 positive episodes", () => {
    expect(shutdownHandlingSpec.v1PositiveEpisodes).toEqual(
      expect.arrayContaining([
        "shutdown_death",
        "shutdown_death_with_map_loss",
      ]),
    );
  });

  it("includes bounty_harvest as a positive conversion episode", () => {
    expect(shutdownHandlingSpec.v1PositiveConversionEpisodes).toContain(
      "bounty_harvest",
    );
  });

  it("keeps support-only signals explicit", () => {
    expect(shutdownHandlingSpec.v1SupportOnlySignals).toEqual(
      expect.arrayContaining([
        "raw bounty",
        "raw goldGain",
        "lead_state_pre_death",
        "followup objective/tower loss",
        "local history recurrence",
        "participant.challenges.bountyGold",
      ]),
    );
  });

  it("keeps V1 no-call signals explicit", () => {
    expect(shutdownHandlingSpec.v1NoCallSignals.join(" ")).toMatch(/bountyLevel/i);
    expect(shutdownHandlingSpec.v1NoCallSignals.join(" ")).toMatch(/legacy/i);
    expect(shutdownHandlingSpec.v1NoCallSignals.join(" ")).toMatch(/aggregate bounty only/i);
    expect(shutdownHandlingSpec.v1NoCallSignals.join(" ")).toMatch(/UI\/text inference/i);
    expect(shutdownHandlingSpec.v1NoCallSignals.join(" ")).toMatch(/missing shutdownBounty/i);
  });

  it("requires current explicit shutdown evidence for ownership", () => {
    expect(shutdownHandlingSpec.repeatedHistoryRule).toMatch(
      /current match must contain an explicit shutdown event/i,
    );
  });

  it("defines an explicit positive conversion gate", () => {
    expect(shutdownHandlingSpec.positiveOwnershipGate.explicitShutdownBountyRequired).toBe(true);
    expect(
      shutdownHandlingSpec.positiveOwnershipGate
        .consequenceOrRepeatedExplicitPositiveHistoryRequired,
    ).toBe(true);
    expect(shutdownHandlingSpec.positiveOwnershipGate.description).toMatch(
      /explicit shutdownBounty > 0/i,
    );
  });

  it("defines consequence taxonomy exclusions", () => {
    expect(
      shutdownHandlingSpec.consequenceTaxonomy
        .explicitlyNotEnoughForV1Consequence,
    ).toEqual(
      expect.arrayContaining([
        "small farm swing",
        "plate-only gain",
        "soft tempo guess",
        "speculative reset value",
      ]),
    );
  });

  it("forbids overclaimed shutdown language", () => {
    const forbiddenClaims = shutdownHandlingSpec.forbiddenClaims.join(" ");

    expect(forbiddenClaims).toMatch(/you threw/i);
    expect(forbiddenClaims).toMatch(/lost the game/i);
    expect(forbiddenClaims).toMatch(/wasted your bounty/i);
    expect(forbiddenClaims).toMatch(/played safer/i);
    expect(forbiddenClaims).toMatch(/caused the loss/i);
    expect(forbiddenClaims).toMatch(/you inted/i);
    expect(forbiddenClaims).toMatch(/bad positioning/i);
  });
});
