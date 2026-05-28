import { describe, expect, it } from "vitest";

import { sideRotationSpec } from "./side-rotation.definition";

describe("sideRotationSpec", () => {
  it("uses the canonical side_rotation concept ID", () => {
    expect(sideRotationSpec.conceptId).toBe("side_rotation");
  });

  it("includes V1 positive side rotation episodes", () => {
    expect(sideRotationSpec.v1PositiveEpisodes).toEqual(
      expect.arrayContaining([
        "side_lane_overstay",
        "side_absent_no_trade",
      ]),
    );
  });

  it("includes legitimate side trade as weakening", () => {
    expect(sideRotationSpec.v1WeakeningEpisodes).toContain(
      "legitimate_side_trade",
    );
  });

  it("keeps side flag and plate-only trade support-only", () => {
    expect(sideRotationSpec.v1SupportOnlySignals).toEqual(
      expect.arrayContaining([
        "side_lane_flag alone",
        "plate-only trade value",
      ]),
    );
  });

  it("requires clear side assignment, meaningful map event, and no meaningful trade", () => {
    expect(sideRotationSpec.hardGates.clearSideAssignmentRequired).toBe(true);
    expect(sideRotationSpec.hardGates.meaningfulMapEventRequired).toBe(true);
    expect(
      sideRotationSpec.hardGates.noMeaningfulCrossMapTradeRequired,
    ).toBe(true);
  });

  it("marks weak trade values as insufficient", () => {
    expect(sideRotationSpec.tradeValueTaxonomy.supportOnlyOrInsufficient).toEqual(
      expect.arrayContaining([
        "plate-only gain",
        "small farm swing",
        "soft tempo guess",
        "speculative reset value",
      ]),
    );
  });

  it("includes required no-call signals", () => {
    expect(sideRotationSpec.v1NoCallSignals).toEqual(
      expect.arrayContaining([
        "side_assignment_uncertain",
        "cross_map_trade_uncertain",
        "teleport_or_role_duty_unknown",
      ]),
    );
  });

  it("forbids generic grouping and split-push blame", () => {
    const forbiddenClaims = sideRotationSpec.forbiddenClaims.join(" ");

    expect(forbiddenClaims).toMatch(/should have grouped/i);
    expect(forbiddenClaims).toMatch(/split pushing was wrong/i);
    expect(forbiddenClaims).toMatch(/abandoned your team/i);
  });
});
