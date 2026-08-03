import { describe, expect, it } from "vitest";
import { junglePressureSpec } from "./jungle-pressure.spec";

describe("junglePressureSpec", () => {
  it("uses the canonical concept id", () => {
    expect(junglePressureSpec.conceptId).toBe("jungle_pressure");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(junglePressureSpec.implementationBoundary).toHaveProperty("v1");
    expect(junglePressureSpec.implementationBoundary).toHaveProperty("v1_5");
    expect(junglePressureSpec.implementationBoundary).toHaveProperty("v2");
    expect(junglePressureSpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids jungle blame language", () => {
    expect(junglePressureSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["jungle gap", "your jungler ruined your lane", "play safer"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(junglePressureSpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(junglePressureSpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(junglePressureSpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(junglePressureSpec.noCallReasons.length).toBeGreaterThan(0);
    expect(junglePressureSpec.deferTo).toEqual(
      expect.arrayContaining(["lane_stability", "death_timing", "vision_fog", "objective_setup"])
    );
    expect(junglePressureSpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("requires explicit jungle-link conceptually", () => {
    const searchableSpec = [
      junglePressureSpec.description,
      junglePressureSpec.ownerRule,
      ...junglePressureSpec.implementationBoundary.v1
    ].join(" ");

    expect(searchableSpec).toMatch(/explicit.*jungle-linked|jungle-linked.*explicit/i);
    expect(junglePressureSpec.noCallReasons).toContain("jungle_link_evidence_missing");
  });

  it("excludes proximity-only or hover/pathing ownership", () => {
    const searchableSpec = [
      ...junglePressureSpec.excludes,
      ...junglePressureSpec.implementationBoundary.deferAvoid
    ].join(" ");

    expect(searchableSpec).toMatch(/Proximity-only pathing/i);
    expect(searchableSpec).toMatch(/probable hover/i);
  });

  it("excludes allied-jungle blame without evidence", () => {
    expect(junglePressureSpec.excludes.join(" ")).toMatch(/Allied-jungle blame/i);
    expect(junglePressureSpec.implementationBoundary.deferAvoid.join(" ")).toMatch(
      /blame allied jungle/i
    );
  });
});
