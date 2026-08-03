import { describe, expect, it } from "vitest";
import { draftMatchupSpec } from "./draft-matchup.spec";

describe("draftMatchupSpec", () => {
  it("uses the canonical concept id", () => {
    expect(draftMatchupSpec.conceptId).toBe("draft_matchup");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(draftMatchupSpec.implementationBoundary).toHaveProperty("v1");
    expect(draftMatchupSpec.implementationBoundary).toHaveProperty("v1_5");
    expect(draftMatchupSpec.implementationBoundary).toHaveProperty("v2");
    expect(draftMatchupSpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids matchup blame", () => {
    expect(draftMatchupSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["bad matchup", "counterpick diff", "draft lost the game"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(draftMatchupSpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(draftMatchupSpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(draftMatchupSpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(draftMatchupSpec.noCallReasons.length).toBeGreaterThan(0);
    expect(draftMatchupSpec.deferTo).toEqual(
      expect.arrayContaining(["champion_comfort", "lane_stability", "early_economy"])
    );
    expect(draftMatchupSpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("never owns one game in V1", () => {
    expect(draftMatchupSpec.implementationBoundary.v1.join(" ")).toMatch(/tag-only for single games/i);
    expect(draftMatchupSpec.noCallReasons).toContain("one_game_only");
  });

  it("excludes counterpick and draft-lost-the-game style blame", () => {
    expect(draftMatchupSpec.excludes.join(" ")).toMatch(/Counterpick blame/i);
    expect(draftMatchupSpec.excludes.join(" ")).toMatch(/Draft lost the game/i);
  });

  it("encodes trend and sample requirements", () => {
    const searchableSpec = [
      draftMatchupSpec.ownerRule,
      ...draftMatchupSpec.includes,
      ...draftMatchupSpec.implementationBoundary.v1_5
    ].join(" ");

    expect(searchableSpec).toMatch(/repeated/i);
    expect(searchableSpec).toMatch(/sample/i);
  });
});
