import { describe, expect, it } from "vitest";
import { deathTimingSpec } from "./death-timing.spec";

describe("deathTimingSpec", () => {
  it("uses the canonical concept id", () => {
    expect(deathTimingSpec.conceptId).toBe("death_timing");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(deathTimingSpec.implementationBoundary).toHaveProperty("v1");
    expect(deathTimingSpec.implementationBoundary).toHaveProperty("v1_5");
    expect(deathTimingSpec.implementationBoundary).toHaveProperty("v2");
    expect(deathTimingSpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids generic or blamey death wording", () => {
    expect(deathTimingSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["die less", "you threw", "bad map awareness"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(deathTimingSpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(deathTimingSpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(deathTimingSpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(deathTimingSpec.noCallReasons.length).toBeGreaterThan(0);
    expect(deathTimingSpec.deferTo).toEqual(expect.arrayContaining(["objective_setup"]));
    expect(deathTimingSpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("supports isolated side punish style review", () => {
    const searchableSpec = [
      ...deathTimingSpec.includes,
      ...deathTimingSpec.implementationBoundary.v1
    ].join(" ");

    expect(searchableSpec).toMatch(/isolated side punish/i);
  });

  it("keeps hard positioning blame out of the V1 boundary", () => {
    expect(deathTimingSpec.implementationBoundary.v1.join(" ")).not.toMatch(/positioning/i);
    expect(deathTimingSpec.implementationBoundary.deferAvoid.join(" ")).toMatch(
      /hard positioning/i
    );
  });
});
