import { describe, expect, it } from "vitest";
import { waveStateSpec } from "./wave-state.spec";

describe("waveStateSpec", () => {
  it("uses the canonical concept id", () => {
    expect(waveStateSpec.conceptId).toBe("wave_state");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(waveStateSpec.implementationBoundary).toHaveProperty("v1");
    expect(waveStateSpec.implementationBoundary).toHaveProperty("v1_5");
    expect(waveStateSpec.implementationBoundary).toHaveProperty("v2");
    expect(waveStateSpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids wave blame", () => {
    expect(waveStateSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["you mismanaged the wave", "you recalled on a bad wave", "bad freeze"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(waveStateSpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(waveStateSpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(waveStateSpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(waveStateSpec.noCallReasons.length).toBeGreaterThan(0);
    expect(waveStateSpec.deferTo).toEqual(
      expect.arrayContaining(["early_economy", "reset_tempo", "lane_stability", "side_rotation"])
    );
    expect(waveStateSpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("is clearly non-owner-grade in V1", () => {
    expect(waveStateSpec.ownerGrade).toBe(false);
    expect(waveStateSpec.implementationBoundary.v1.join(" ")).toMatch(/non-owner-grade/i);
  });

  it("excludes exact freeze, crash, and bounce claims", () => {
    expect(waveStateSpec.excludes.join(" ")).toMatch(/Exact freeze/i);
    expect(waveStateSpec.excludes.join(" ")).toMatch(/Exact crash/i);
    expect(waveStateSpec.excludes.join(" ")).toMatch(/Exact bounce/i);
  });

  it("forbidden claims include wave-blame language", () => {
    expect(waveStateSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["you mismanaged the wave", "you recalled on a bad wave"])
    );
  });
});
