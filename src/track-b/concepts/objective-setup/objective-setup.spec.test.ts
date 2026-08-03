import { describe, expect, it } from "vitest";
import { objectiveSetupSpec } from "./objective-setup.spec";

describe("objectiveSetupSpec", () => {
  it("uses the canonical concept id", () => {
    expect(objectiveSetupSpec.conceptId).toBe("objective_setup");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(objectiveSetupSpec.implementationBoundary).toHaveProperty("v1");
    expect(objectiveSetupSpec.implementationBoundary).toHaveProperty("v1_5");
    expect(objectiveSetupSpec.implementationBoundary).toHaveProperty("v2");
    expect(objectiveSetupSpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids generic or blamey objective wording", () => {
    expect(objectiveSetupSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["bad macro", "you threw", "you should always contest"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(objectiveSetupSpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(objectiveSetupSpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(objectiveSetupSpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(objectiveSetupSpec.noCallReasons.length).toBeGreaterThan(0);
    expect(objectiveSetupSpec.deferTo).toEqual(expect.arrayContaining(["objective_trade"]));
    expect(objectiveSetupSpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("includes pre_objective_death in V1", () => {
    expect(objectiveSetupSpec.derivedEpisodeTypes).toContain("pre_objective_death");
    expect(objectiveSetupSpec.implementationBoundary.v1.join(" ")).toMatch(
      /pre_objective_death/
    );
  });

  it("excludes HP and mana readiness from V1", () => {
    expect(objectiveSetupSpec.implementationBoundary.deferAvoid.join(" ")).toMatch(/HP\/mana/i);
  });

  it("includes required secondary tags", () => {
    expect(objectiveSetupSpec.secondaryTagCandidates).toEqual(
      expect.arrayContaining([
        "death_timing",
        "vision_fog",
        "side_rotation",
        "objective_trade",
        "reset_tempo",
        "early_economy",
        "fight_selection"
      ])
    );
  });

  it("treats objective_traded_with_value as suppression or handoff, not a positive owner case", () => {
    expect(objectiveSetupSpec.implementationBoundary.v1.join(" ")).toMatch(
      /suppression or handoff to objective_trade/
    );
  });
});
