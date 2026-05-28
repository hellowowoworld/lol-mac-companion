import { describe, expect, it } from "vitest";

import { laneStabilitySpec } from "./lane-stability.definition";

describe("laneStabilitySpec", () => {
  it("uses the canonical lane_stability concept ID", () => {
    expect(laneStabilitySpec.conceptId).toBe("lane_stability");
  });

  it("includes V1 positive episodes", () => {
    expect(laneStabilitySpec.v1PositiveEpisodes).toEqual(
      expect.arrayContaining([
        "lane_checkpoint_deficit",
        "lane_opponent_checkpoint_gap",
        "lane_deficit_persisted",
        "lane_deficit_recovered",
      ]),
    );
  });

  it("requires reliable lane-opponent inference", () => {
    expect(
      laneStabilitySpec.hardGates.reliableLaneOpponentInferenceRequired,
    ).toBe(true);
  });

  it("requires high-confidence pairing for bot-lane owner-grade claims", () => {
    expect(
      laneStabilitySpec.hardGates
        .botLaneOwnerGradeRequiresHighConfidencePairing,
    ).toBe(true);
    expect(laneStabilitySpec.laneOpponentInferenceModel.botLane.join(" ")).toMatch(
      /Owner-grade requires high-confidence pairing/i,
    );
  });

  it("includes key lane no-call signals", () => {
    expect(laneStabilitySpec.v1NoCallSignals).toEqual(
      expect.arrayContaining([
        "lane_opponent_uncertain",
        "teamPosition_invalid_or_empty",
        "lane_swap_possible",
        "support_adc_pairing_ambiguous",
      ]),
    );
  });

  it("lists required stronger owner concepts", () => {
    expect(laneStabilitySpec.strongerOwnerConcepts).toEqual(
      expect.arrayContaining([
        "early_economy",
        "death_timing",
        "jungle_pressure",
        "draft_matchup",
        "objective_setup",
        "play_behind",
      ]),
    );
  });

  it("forbids generic lane blame claims", () => {
    const forbiddenClaims = laneStabilitySpec.forbiddenClaims.join(" ");

    expect(forbiddenClaims).toMatch(/lost lane/i);
    expect(forbiddenClaims).toMatch(/got gapped/i);
  });

  it("keeps weakside tradeoff as weakening, not positive owner evidence", () => {
    expect(laneStabilitySpec.v1WeakeningEpisodes).toContain(
      "weakside_tradeoff_positive",
    );
    expect(laneStabilitySpec.v1PositiveEpisodes).not.toContain(
      "weakside_tradeoff_positive",
    );
  });
});
