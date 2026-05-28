import { describe, expect, it } from "vitest";

import { deathTimingSpec } from "./death-timing.definition";

describe("deathTimingSpec", () => {
  it("uses the canonical death_timing concept ID", () => {
    expect(deathTimingSpec.conceptId).toBe("death_timing");
  });

  it("includes V1 positive episodes", () => {
    expect(deathTimingSpec.v1PositiveEpisodes).toEqual(
      expect.arrayContaining([
        "pre_objective_death_base",
        "isolated_side_death",
        "late_game_punish_death",
        "repeated_phase_region_death",
        "death_with_no_trade",
      ]),
    );
  });

  it("includes V1 weakening and no-call episodes", () => {
    expect(deathTimingSpec.v1WeakeningEpisodes).toEqual(
      expect.arrayContaining([
        "death_with_favourable_trade",
        "teamfight_death_no_call",
      ]),
    );
  });

  it("lists stronger owner concepts", () => {
    expect(deathTimingSpec.strongerOwnerConcepts).toEqual(
      expect.arrayContaining([
        "objective_setup",
        "shutdown_handling",
        "side_rotation",
        "vision_fog",
        "fight_selection",
        "teamfight_positioning",
        "play_behind",
        "lead_conversion",
      ]),
    );
  });

  it("forbids generic death blame claims", () => {
    expect(deathTimingSpec.forbiddenClaims.join(" ")).toMatch(/die less/i);
    expect(deathTimingSpec.forbiddenClaims.join(" ")).toMatch(/stop inting/i);
    expect(deathTimingSpec.forbiddenClaims.join(" ")).toMatch(/you inted/i);
    expect(deathTimingSpec.forbiddenClaims.join(" ")).toMatch(/you threw/i);
    expect(deathTimingSpec.forbiddenClaims.join(" ")).toMatch(/bad positioning/i);
    expect(deathTimingSpec.forbiddenClaims.join(" ")).toMatch(/bad map awareness/i);
  });

  it("includes required no-call reasons", () => {
    expect(deathTimingSpec.noCallReasons).toEqual(
      expect.arrayContaining([
        "teamfight_cluster_ambiguity",
        "stronger_owner_concept",
      ]),
    );
  });
});
