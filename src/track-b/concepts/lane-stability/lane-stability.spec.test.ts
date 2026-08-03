import { describe, expect, it } from "vitest";
import { laneStabilitySpec } from "./lane-stability.spec";

describe("laneStabilitySpec", () => {
  it("uses the canonical concept id", () => {
    expect(laneStabilitySpec.conceptId).toBe("lane_stability");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(laneStabilitySpec.implementationBoundary).toHaveProperty("v1");
    expect(laneStabilitySpec.implementationBoundary).toHaveProperty("v1_5");
    expect(laneStabilitySpec.implementationBoundary).toHaveProperty("v2");
    expect(laneStabilitySpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids generic lane blame", () => {
    expect(laneStabilitySpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["you lost lane", "you got gapped", "bad matchup"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(laneStabilitySpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(laneStabilitySpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(laneStabilitySpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(laneStabilitySpec.noCallReasons.length).toBeGreaterThan(0);
    expect(laneStabilitySpec.deferTo).toEqual(
      expect.arrayContaining(["early_economy", "death_timing", "jungle_pressure"])
    );
    expect(laneStabilitySpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("requires reliable pairing conceptually", () => {
    const searchableSpec = [
      laneStabilitySpec.description,
      laneStabilitySpec.ownerRule,
      ...laneStabilitySpec.implementationBoundary.v1
    ].join(" ");

    expect(searchableSpec).toMatch(/pairing.*reliable|reliable.*pairing/i);
    expect(laneStabilitySpec.noCallReasons).toContain("lane_opponent_uncertain");
  });

  it("excludes one-game matchup blame", () => {
    expect(laneStabilitySpec.excludes.join(" ")).toMatch(/One-game matchup owner logic/i);
    expect(laneStabilitySpec.implementationBoundary.deferAvoid.join(" ")).toMatch(
      /one-game matchup/i
    );
  });

  it("supports persistence and recovery framing", () => {
    const searchableSpec = [
      ...laneStabilitySpec.includes,
      ...laneStabilitySpec.implementationBoundary.v1
    ].join(" ");

    expect(searchableSpec).toMatch(/deficit persisted/i);
    expect(searchableSpec).toMatch(/deficit recovered/i);
  });

  it("keeps bot and ambiguous pairing caution explicit", () => {
    const searchableSpec = [
      ...laneStabilitySpec.includes,
      ...laneStabilitySpec.implementationBoundary.v1,
      ...laneStabilitySpec.debugOnlyFields
    ].join(" ");

    expect(searchableSpec).toMatch(/bot-lane|duo-lane/i);
    expect(searchableSpec).toMatch(/ambiguity/i);
  });
});
