import { describe, expect, it } from "vitest";
import { visionFogSpec } from "./vision-fog.spec";

describe("visionFogSpec", () => {
  it("uses the canonical concept id", () => {
    expect(visionFogSpec.conceptId).toBe("vision_fog");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(visionFogSpec.implementationBoundary).toHaveProperty("v1");
    expect(visionFogSpec.implementationBoundary).toHaveProperty("v1_5");
    expect(visionFogSpec.implementationBoundary).toHaveProperty("v2");
    expect(visionFogSpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids generic vision blame", () => {
    expect(visionFogSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["ward more", "bad map awareness", "you facechecked"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(visionFogSpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(visionFogSpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(visionFogSpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(visionFogSpec.noCallReasons.length).toBeGreaterThan(0);
    expect(visionFogSpec.deferTo).toEqual(
      expect.arrayContaining(["objective_setup", "jungle_pressure", "death_timing"])
    );
    expect(visionFogSpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("keeps V1 death and recurrence based", () => {
    expect(visionFogSpec.implementationBoundary.v1.join(" ")).toMatch(
      /death or recurrence based ownership/i
    );
  });

  it("excludes vision-score-only ownership", () => {
    expect(visionFogSpec.excludes.join(" ")).toMatch(/Vision-score-only ownership/i);
    expect(visionFogSpec.noCallReasons).toContain("vision_score_only");
  });

  it("forbidden claims include map-awareness and ward-more language", () => {
    expect(visionFogSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["bad map awareness", "ward more"])
    );
  });
});
