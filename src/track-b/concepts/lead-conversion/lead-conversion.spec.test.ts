import { describe, expect, it } from "vitest";
import { leadConversionSpec } from "./lead-conversion.spec";

describe("leadConversionSpec", () => {
  it("uses the canonical concept id", () => {
    expect(leadConversionSpec.conceptId).toBe("lead_conversion");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(leadConversionSpec.implementationBoundary).toHaveProperty("v1");
    expect(leadConversionSpec.implementationBoundary).toHaveProperty("v1_5");
    expect(leadConversionSpec.implementationBoundary).toHaveProperty("v2");
    expect(leadConversionSpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids throw and cannot-close framing", () => {
    expect(leadConversionSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["you threw", "you cannot close", "you can't close"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(leadConversionSpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(leadConversionSpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(leadConversionSpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(leadConversionSpec.noCallReasons.length).toBeGreaterThan(0);
    expect(leadConversionSpec.deferTo).toEqual(
      expect.arrayContaining(["shutdown_handling", "objective_setup", "death_timing", "objective_trade"])
    );
    expect(leadConversionSpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("requires confirmed ahead-state context", () => {
    expect(leadConversionSpec.description).toMatch(/confirmed.*lead|confirmed.*ahead/i);
    expect(leadConversionSpec.implementationBoundary.v1.join(" ")).toMatch(
      /confirmed ahead-state context/i
    );
  });

  it("does not allow one isolated swing as default V1 ownership", () => {
    expect(leadConversionSpec.excludes.join(" ")).toMatch(/One isolated swing/i);
    expect(leadConversionSpec.implementationBoundary.deferAvoid.join(" ")).toMatch(
      /one isolated swing/i
    );
  });

  it("defers to obvious stronger owners", () => {
    expect(leadConversionSpec.deferTo).toEqual(
      expect.arrayContaining([
        "shutdown_handling",
        "objective_setup",
        "death_timing",
        "objective_trade",
        "play_behind"
      ])
    );
  });
});
