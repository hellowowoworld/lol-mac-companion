import { describe, expect, it } from "vitest";

import { waveStateSpec } from "./wave-state.definition";

describe("waveStateSpec", () => {
  it("uses the canonical wave_state concept ID", () => {
    expect(waveStateSpec.conceptId).toBe("wave_state");
  });

  it("has no V1 positive episodes", () => {
    expect(waveStateSpec.v1PositiveEpisodes).toHaveLength(0);
  });

  it("stays secondary-tag-only with no owner-grade V1", () => {
    expect(waveStateSpec.surfaceGate.ownerGradeV1).toBe(false);
    expect(waveStateSpec.surfaceGate.surface).toBe("secondary_tag_only");
    expect(waveStateSpec.hardGates.ownerGradeV1).toBe(false);
  });

  it("includes support-only prompt episodes", () => {
    expect(waveStateSpec.v1PromptEpisodes).toEqual(
      expect.arrayContaining([
        "lane_exit_tax",
        "wave_state_uncertain_no_call",
      ]),
    );
  });

  it("no-calls unobservable and exact wave claims", () => {
    expect(waveStateSpec.v1NoCallSignals.join(" ")).toMatch(
      /wave_state_not_observable/i,
    );
    expect(waveStateSpec.v1NoCallSignals.join(" ")).toMatch(
      /exact freeze\/crash\/bounce\/slow-push claims/i,
    );
  });

  it("forbids direct wave mismanagement claims", () => {
    const forbiddenClaims = waveStateSpec.forbiddenClaims.join(" ");

    expect(forbiddenClaims).toMatch(/mismanaged the wave/i);
    expect(forbiddenClaims).toMatch(/recalled on a bad wave/i);
    expect(forbiddenClaims).toMatch(/freeze, crash, bounce/i);
  });

  it("lists required stronger owner concepts", () => {
    expect(waveStateSpec.strongerOwnerConcepts).toEqual(
      expect.arrayContaining([
        "early_economy",
        "reset_tempo",
        "lane_stability",
        "side_rotation",
      ]),
    );
  });
});
