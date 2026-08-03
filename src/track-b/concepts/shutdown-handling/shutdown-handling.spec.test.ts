import { describe, expect, it } from "vitest";
import { shutdownHandlingSpec } from "./shutdown-handling.spec";

describe("shutdownHandlingSpec", () => {
  it("uses the canonical concept id", () => {
    expect(shutdownHandlingSpec.conceptId).toBe("shutdown_handling");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(shutdownHandlingSpec.implementationBoundary).toHaveProperty("v1");
    expect(shutdownHandlingSpec.implementationBoundary).toHaveProperty("v1_5");
    expect(shutdownHandlingSpec.implementationBoundary).toHaveProperty("v2");
    expect(shutdownHandlingSpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids throw and causality overclaims", () => {
    expect(shutdownHandlingSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["you threw", "this caused the loss", "this lost the game"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(shutdownHandlingSpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(shutdownHandlingSpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(shutdownHandlingSpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(shutdownHandlingSpec.noCallReasons.length).toBeGreaterThan(0);
    expect(shutdownHandlingSpec.deferTo).toEqual(
      expect.arrayContaining(["objective_setup", "lead_conversion", "play_behind"])
    );
    expect(shutdownHandlingSpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("requires explicit shutdown linkage in V1", () => {
    expect(shutdownHandlingSpec.requiredEvidenceAtoms).toContain("shutdown_explicit_link");
    expect(shutdownHandlingSpec.implementationBoundary.v1.join(" ")).toMatch(
      /shutdownBounty > 0/i
    );
  });

  it("excludes aggregate and legacy only ownership", () => {
    const searchableSpec = [
      ...shutdownHandlingSpec.excludes,
      ...shutdownHandlingSpec.implementationBoundary.v1,
      ...shutdownHandlingSpec.implementationBoundary.deferAvoid
    ].join(" ");

    expect(searchableSpec).toMatch(/aggregate/i);
    expect(searchableSpec).toMatch(/legacy/i);
    expect(searchableSpec).toMatch(/bountyLevel/i);
  });

  it("includes bounty ambiguity and no-clear-consequence handling", () => {
    expect(shutdownHandlingSpec.noCallReasons).toEqual(
      expect.arrayContaining(["bounty_signal_ambiguous", "objective_link_too_weak"])
    );
    expect(shutdownHandlingSpec.implementationBoundary.v1.join(" ")).toMatch(
      /clear map consequence/i
    );
  });
});
