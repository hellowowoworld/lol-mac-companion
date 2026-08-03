import { describe, expect, it } from "vitest";
import { fightSelectionSpec } from "./fight-selection.spec";

describe("fightSelectionSpec", () => {
  it("uses the canonical concept id", () => {
    expect(fightSelectionSpec.conceptId).toBe("fight_selection");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(fightSelectionSpec.implementationBoundary).toHaveProperty("v1");
    expect(fightSelectionSpec.implementationBoundary).toHaveProperty("v1_5");
    expect(fightSelectionSpec.implementationBoundary).toHaveProperty("v2");
    expect(fightSelectionSpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids generic fight blame", () => {
    expect(fightSelectionSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["low KP means bad teamfighting", "bad teamfighting", "you should always join"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(fightSelectionSpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(fightSelectionSpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(fightSelectionSpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(fightSelectionSpec.noCallReasons.length).toBeGreaterThan(0);
    expect(fightSelectionSpec.deferTo).toEqual(
      expect.arrayContaining(["side_rotation", "objective_setup", "death_timing"])
    );
    expect(fightSelectionSpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("excludes low-KP-only ownership", () => {
    expect(fightSelectionSpec.excludes.join(" ")).toMatch(/Low kill participation ownership/i);
    expect(fightSelectionSpec.noCallReasons).toContain("low_kp_only");
  });

  it("excludes execution, positioning, and target-selection blame", () => {
    const searchableSpec = [
      ...fightSelectionSpec.excludes,
      ...fightSelectionSpec.implementationBoundary.deferAvoid
    ].join(" ");

    expect(searchableSpec).toMatch(/Target-selection blame/i);
    expect(searchableSpec).toMatch(/Mechanical execution blame/i);
    expect(searchableSpec).toMatch(/Positioning blame/i);
  });

  it("keeps V1 objective and structure fight centered", () => {
    expect(fightSelectionSpec.implementationBoundary.v1.join(" ")).toMatch(
      /objective fights and obvious structure/i
    );
  });
});
