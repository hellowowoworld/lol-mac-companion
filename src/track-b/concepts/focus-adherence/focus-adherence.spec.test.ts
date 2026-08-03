import { describe, expect, it } from "vitest";
import { focusAdherenceSpec } from "./focus-adherence.spec";

describe("focusAdherenceSpec", () => {
  it("uses the canonical concept id", () => {
    expect(focusAdherenceSpec.conceptId).toBe("focus_adherence");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(focusAdherenceSpec.implementationBoundary).toHaveProperty("v1");
    expect(focusAdherenceSpec.implementationBoundary).toHaveProperty("v1_5");
    expect(focusAdherenceSpec.implementationBoundary).toHaveProperty("v2");
    expect(focusAdherenceSpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids effort and mindset blame", () => {
    expect(focusAdherenceSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["you ignored coaching", "you were unfocused", "mental-state claims"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(focusAdherenceSpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(focusAdherenceSpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(focusAdherenceSpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(focusAdherenceSpec.noCallReasons.length).toBeGreaterThan(0);
    expect(focusAdherenceSpec.deferTo).toEqual(
      expect.arrayContaining(["death_timing", "objective_setup", "early_economy"])
    );
    expect(focusAdherenceSpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("requires prior focus contract conceptually", () => {
    const searchableSpec = [
      focusAdherenceSpec.description,
      focusAdherenceSpec.ownerRule,
      ...focusAdherenceSpec.implementationBoundary.v1
    ].join(" ");

    expect(searchableSpec).toMatch(/prior focus contract|tracked review target/i);
  });

  it("excludes effort, mindset, and ignored-coaching claims", () => {
    expect(focusAdherenceSpec.excludes.join(" ")).toMatch(/ignored coaching/i);
    expect(focusAdherenceSpec.excludes.join(" ")).toMatch(/Mental-state/i);
    expect(focusAdherenceSpec.forbiddenClaims).toContain("you were unfocused");
  });

  it("is clearly trend and meta-review rather than one-match gameplay ownership", () => {
    expect(focusAdherenceSpec.description).toMatch(/Meta-review/i);
    expect(focusAdherenceSpec.trendLabels).not.toContain("single_match");
    expect(focusAdherenceSpec.implementationBoundary.v1.join(" ")).toMatch(/trend-only ownership/i);
  });
});
