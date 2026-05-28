import { describe, expect, it } from "vitest";

import { visionFogSpec } from "./vision-fog.definition";

describe("visionFogSpec", () => {
  it("uses the canonical vision_fog concept ID", () => {
    expect(visionFogSpec.conceptId).toBe("vision_fog");
  });

  it("includes V1 positive fog death episodes", () => {
    expect(visionFogSpec.v1PositiveEpisodes).toEqual(
      expect.arrayContaining([
        "river_fog_death",
        "objective_approach_death",
        "enemy_jungle_entry_death",
        "repeated_fog_region_death",
      ]),
    );
  });

  it("keeps vision stats and ward data support-only", () => {
    expect(visionFogSpec.v1SupportOnlySignals).toEqual(
      expect.arrayContaining([
        "vision_score_final",
        "vision_score_per_min",
        "wards_placed_total",
        "control_wards_placed_total",
        "wards_killed_total",
        "ward_events_local",
        "low_vision_objective_approach",
      ]),
    );
  });

  it("includes required no-call signals", () => {
    expect(visionFogSpec.v1NoCallSignals).toEqual(
      expect.arrayContaining([
        "vision_score_only",
        "death_region_uncertain",
        "ward_data_anomaly",
        "fight_cluster_ambiguous",
      ]),
    );
  });

  it("rejects ownership from vision score or ward totals alone", () => {
    expect(visionFogSpec.hardGates.visionScoreAloneCanOwn).toBe(false);
    expect(visionFogSpec.hardGates.wardTotalsAloneCanOwn).toBe(false);
  });

  it("lists required stronger owner concepts", () => {
    expect(visionFogSpec.strongerOwnerConcepts).toEqual(
      expect.arrayContaining([
        "objective_setup",
        "death_timing",
        "jungle_pressure",
        "teamfight_positioning",
      ]),
    );
  });

  it("forbids generic vision blame claims", () => {
    const forbiddenClaims = visionFogSpec.forbiddenClaims.join(" ");

    expect(forbiddenClaims).toMatch(/ward more/i);
    expect(forbiddenClaims).toMatch(/bad map awareness/i);
    expect(forbiddenClaims).toMatch(/facechecked/i);
  });
});
