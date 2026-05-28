import { describe, expect, it } from "vitest";

import { junglePressureSpec } from "./jungle-pressure.definition";

describe("junglePressureSpec", () => {
  it("uses the canonical jungle_pressure concept ID", () => {
    expect(junglePressureSpec.conceptId).toBe("jungle_pressure");
  });

  it("includes V1 positive jungle-linked death", () => {
    expect(junglePressureSpec.v1PositiveEpisodes).toContain(
      "jungle_linked_death",
    );
  });

  it("requires explicit jungle link for owner-grade calls", () => {
    expect(junglePressureSpec.hardGates.explicitJungleLinkRequired).toBe(true);
  });

  it("allows enemy jungler killer or assister in lane-phase punish events", () => {
    expect(junglePressureSpec.jungleLinkContract.allowedPatterns).toEqual(
      expect.arrayContaining([
        "Enemy jungler is killer in lane-phase player death.",
        "Enemy jungler is assister in lane-phase player death.",
      ]),
    );
  });

  it("keeps proximity-only signals support-only or no-call", () => {
    expect(junglePressureSpec.v1SupportOnlySignals).toContain(
      "proximity-only signals",
    );
    expect(junglePressureSpec.v1NoCallSignals).toContain(
      "proximity_only_inference",
    );
    expect(junglePressureSpec.hardGates.proximityAloneCanOwn).toBe(false);
  });

  it("includes required no-call signals", () => {
    expect(junglePressureSpec.v1NoCallSignals).toEqual(
      expect.arrayContaining([
        "jungle_link_evidence_missing",
        "proximity_only_inference",
        "teamfight_cluster_ambiguity",
      ]),
    );
  });

  it("forbids jungle blame claims", () => {
    const forbiddenClaims = junglePressureSpec.forbiddenClaims.join(" ");

    expect(forbiddenClaims).toMatch(/jungle gap/i);
    expect(forbiddenClaims).toMatch(/jungler ruined your lane/i);
    expect(forbiddenClaims).toMatch(/should have known the gank/i);
  });

  it("lists required stronger owner concepts", () => {
    expect(junglePressureSpec.strongerOwnerConcepts).toEqual(
      expect.arrayContaining([
        "lane_stability",
        "death_timing",
        "vision_fog",
        "objective_setup",
      ]),
    );
  });
});
