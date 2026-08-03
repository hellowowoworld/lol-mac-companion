import { describe, expect, it } from "vitest";
import { championComfortSpec } from "./champion-comfort.spec";

describe("championComfortSpec", () => {
  it("uses the canonical concept id", () => {
    expect(championComfortSpec.conceptId).toBe("champion_comfort");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(championComfortSpec.implementationBoundary).toHaveProperty("v1");
    expect(championComfortSpec.implementationBoundary).toHaveProperty("v1_5");
    expect(championComfortSpec.implementationBoundary).toHaveProperty("v2");
    expect(championComfortSpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids tiny-sample champion blame", () => {
    expect(championComfortSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["drop this champ", "this champ is bad for you", "champion diff"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(championComfortSpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(championComfortSpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(championComfortSpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(championComfortSpec.noCallReasons.length).toBeGreaterThan(0);
    expect(championComfortSpec.deferTo).toEqual(
      expect.arrayContaining(["draft_matchup", "lane_stability", "early_economy"])
    );
    expect(championComfortSpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("requires meaningful champion-role sample conceptually", () => {
    expect(championComfortSpec.implementationBoundary.v1.join(" ")).toMatch(
      /meaningful champion-role sample/i
    );
    expect(championComfortSpec.noCallReasons).toContain("sample_too_small");
  });

  it("does not allow one-game ownership", () => {
    expect(championComfortSpec.excludes.join(" ")).toMatch(/One-game ownership/i);
    expect(championComfortSpec.implementationBoundary.deferAvoid.join(" ")).toMatch(/one-game/i);
  });

  it("excludes drop-this-champ tiny-sample framing", () => {
    expect(championComfortSpec.excludes.join(" ")).toMatch(/tiny sample/i);
    expect(championComfortSpec.forbiddenClaims).toContain("drop this champ");
  });
});
