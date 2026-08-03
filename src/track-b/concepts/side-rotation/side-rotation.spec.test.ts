import { describe, expect, it } from "vitest";
import { sideRotationSpec } from "./side-rotation.spec";

describe("sideRotationSpec", () => {
  it("uses the canonical concept id", () => {
    expect(sideRotationSpec.conceptId).toBe("side_rotation");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(sideRotationSpec.implementationBoundary).toHaveProperty("v1");
    expect(sideRotationSpec.implementationBoundary).toHaveProperty("v1_5");
    expect(sideRotationSpec.implementationBoundary).toHaveProperty("v2");
    expect(sideRotationSpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids grouping and split-push blame", () => {
    expect(sideRotationSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["you should have grouped", "split pushing was wrong", "bad macro"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(sideRotationSpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(sideRotationSpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(sideRotationSpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(sideRotationSpec.noCallReasons.length).toBeGreaterThan(0);
    expect(sideRotationSpec.deferTo).toEqual(
      expect.arrayContaining(["objective_trade", "objective_setup", "fight_selection"])
    );
    expect(sideRotationSpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("requires meaningful absence plus no meaningful trade conceptually", () => {
    const searchableSpec = [
      sideRotationSpec.description,
      ...sideRotationSpec.includes,
      ...sideRotationSpec.implementationBoundary.v1
    ].join(" ");

    expect(searchableSpec).toMatch(/clear side absence/i);
    expect(searchableSpec).toMatch(/no meaningful/i);
  });

  it("excludes plate-only trade as sufficient V1 value", () => {
    expect(sideRotationSpec.excludes.join(" ")).toMatch(/Plate-only trade/i);
    expect(sideRotationSpec.implementationBoundary.deferAvoid.join(" ")).toMatch(/plate-only/i);
  });

  it("forbidden claims include grouped and split-push language", () => {
    expect(sideRotationSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["you should have grouped", "split pushing was wrong"])
    );
  });
});
