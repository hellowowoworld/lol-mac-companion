import { describe, expect, it } from "vitest";
import { playBehindSpec } from "./play-behind.spec";

describe("playBehindSpec", () => {
  it("uses the canonical concept id", () => {
    expect(playBehindSpec.conceptId).toBe("play_behind");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(playBehindSpec.implementationBoundary).toHaveProperty("v1");
    expect(playBehindSpec.implementationBoundary).toHaveProperty("v1_5");
    expect(playBehindSpec.implementationBoundary).toHaveProperty("v2");
    expect(playBehindSpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids generic or moralizing behind-state wording", () => {
    expect(playBehindSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["play safer", "you threw", "bad macro"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(playBehindSpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(playBehindSpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(playBehindSpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(playBehindSpec.noCallReasons.length).toBeGreaterThan(0);
    expect(playBehindSpec.deferTo).toEqual(expect.arrayContaining(["objective_trade"]));
    expect(playBehindSpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("starts only after a confirmed behind state", () => {
    expect(playBehindSpec.description).toMatch(/after a confirmed behind state/i);
    expect(playBehindSpec.implementationBoundary.v1.join(" ")).toMatch(
      /confirmed behind-state window/i
    );
  });

  it("excludes cause attribution for the initial deficit", () => {
    expect(playBehindSpec.excludes.join(" ")).toMatch(/Cause attribution/i);
    expect(playBehindSpec.implementationBoundary.deferAvoid.join(" ")).toMatch(
      /initial cause of the deficit/i
    );
  });
});
