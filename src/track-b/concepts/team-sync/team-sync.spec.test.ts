import { describe, expect, it } from "vitest";
import { teamSyncSpec } from "./team-sync.spec";

describe("teamSyncSpec", () => {
  it("uses the canonical concept id", () => {
    expect(teamSyncSpec.conceptId).toBe("team_sync");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(teamSyncSpec.implementationBoundary).toHaveProperty("v1");
    expect(teamSyncSpec.implementationBoundary).toHaveProperty("v1_5");
    expect(teamSyncSpec.implementationBoundary).toHaveProperty("v2");
    expect(teamSyncSpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids team-wait and resource certainty claims", () => {
    expect(teamSyncSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["your team should have waited", "cooldowns were not ready", "mana was not ready"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(teamSyncSpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(teamSyncSpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(teamSyncSpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(teamSyncSpec.noCallReasons.length).toBeGreaterThan(0);
    expect(teamSyncSpec.deferTo).toEqual(
      expect.arrayContaining(["reset_tempo", "objective_setup", "side_rotation", "fight_selection"])
    );
    expect(teamSyncSpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("excludes cooldown and mana claims", () => {
    expect(teamSyncSpec.excludes.join(" ")).toMatch(/Cooldown claims/i);
    expect(teamSyncSpec.excludes.join(" ")).toMatch(/Mana claims/i);
  });

  it("excludes team should have waited wording", () => {
    expect(teamSyncSpec.excludes.join(" ")).toMatch(/Team should have waited/i);
    expect(teamSyncSpec.forbiddenClaims).toContain("your team should have waited");
  });

  it("is more conservative than reset tempo and objective setup", () => {
    expect(teamSyncSpec.ownerGrade).toBe(false);
    expect(teamSyncSpec.implementationBoundary.v1.join(" ")).toMatch(
      /more conservative than reset_tempo and objective_setup/i
    );
  });
});
