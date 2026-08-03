import { describe, expect, it } from "vitest";
import { objectiveTradeSpec } from "./objective-trade.spec";

describe("objectiveTradeSpec", () => {
  it("uses the canonical concept id", () => {
    expect(objectiveTradeSpec.conceptId).toBe("objective_trade");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(objectiveTradeSpec.implementationBoundary).toHaveProperty("v1");
    expect(objectiveTradeSpec.implementationBoundary).toHaveProperty("v1_5");
    expect(objectiveTradeSpec.implementationBoundary).toHaveProperty("v2");
    expect(objectiveTradeSpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids generic or overconfident trade wording", () => {
    expect(objectiveTradeSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["bad macro", "you threw", "you should always contest"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(objectiveTradeSpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(objectiveTradeSpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(objectiveTradeSpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(objectiveTradeSpec.noCallReasons.length).toBeGreaterThan(0);
    expect(objectiveTradeSpec.deferTo).toEqual(expect.arrayContaining(["objective_setup"]));
    expect(objectiveTradeSpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("keeps V1 positive-trade only", () => {
    expect(objectiveTradeSpec.implementationBoundary.v1.join(" ")).toMatch(
      /Positive-trade only/i
    );
    expect(objectiveTradeSpec.excludes.join(" ")).toMatch(/Negative owner cards/i);
  });

  it("excludes plate-only and farm-only trade ownership", () => {
    const searchableSpec = [
      ...objectiveTradeSpec.excludes,
      ...objectiveTradeSpec.implementationBoundary.deferAvoid
    ].join(" ");

    expect(searchableSpec).toMatch(/Plate-only trade ownership/i);
    expect(searchableSpec).toMatch(/Farm-only trade ownership/i);
  });
});
