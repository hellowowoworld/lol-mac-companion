import { describe, expect, it } from "vitest";
import { earlyEconomySpec } from "./early-economy.spec";

describe("earlyEconomySpec", () => {
  it("uses the canonical concept id", () => {
    expect(earlyEconomySpec.conceptId).toBe("early_economy");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(earlyEconomySpec.implementationBoundary).toHaveProperty("v1");
    expect(earlyEconomySpec.implementationBoundary).toHaveProperty("v1_5");
    expect(earlyEconomySpec.implementationBoundary).toHaveProperty("v2");
    expect(earlyEconomySpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids generic economy blame", () => {
    expect(earlyEconomySpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["farm better", "you got gapped", "this one game proves a pattern"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(earlyEconomySpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(earlyEconomySpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(earlyEconomySpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(earlyEconomySpec.noCallReasons.length).toBeGreaterThan(0);
    expect(earlyEconomySpec.deferTo).toEqual(expect.arrayContaining(["reset_tempo"]));
    expect(earlyEconomySpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("includes role-aware checkpoint deficits in V1", () => {
    expect(earlyEconomySpec.implementationBoundary.v1.join(" ")).toMatch(
      /role-aware checkpoint deficits/i
    );
  });

  it("excludes exact wave-state claims", () => {
    expect(earlyEconomySpec.excludes.join(" ")).toMatch(/Exact wave-state blame/i);
    expect(earlyEconomySpec.implementationBoundary.deferAvoid.join(" ")).toMatch(
      /exact wave-state/i
    );
  });

  it("keeps support and jungle cohort caution explicit", () => {
    const searchableSpec = [
      ...earlyEconomySpec.excludes,
      ...earlyEconomySpec.implementationBoundary.v1,
      ...earlyEconomySpec.implementationBoundary.deferAvoid
    ].join(" ");

    expect(searchableSpec).toMatch(/support and jungle cohort caution/i);
  });
});
