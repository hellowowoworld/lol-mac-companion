import { describe, expect, it } from "vitest";

import { draftMatchupSpec } from "./draft-matchup.definition";

describe("draftMatchupSpec", () => {
  it("uses the canonical draft_matchup concept ID", () => {
    expect(draftMatchupSpec.conceptId).toBe("draft_matchup");
  });

  it("has no current-match V1 owner-grade positive episodes", () => {
    expect(draftMatchupSpec.v1PositiveEpisodes).toHaveLength(0);
  });

  it("includes matchup context as support/context", () => {
    expect(draftMatchupSpec.v1ContextEpisodes).toContain(
      "matchup_context_warning",
    );
    expect(draftMatchupSpec.v1SupportOnlySignals).toContain(
      "matchup_context_warning",
    );
  });

  it("keeps matchup_history_pattern guarded or later, not one-game owner", () => {
    expect(draftMatchupSpec.v1GuardedPositiveEpisodes).toContain(
      "matchup_history_pattern",
    );
    expect(draftMatchupSpec.v1PositiveEpisodes).not.toContain(
      "matchup_history_pattern",
    );
  });

  it("rejects one-game owner-grade matchup claims", () => {
    expect(draftMatchupSpec.hardGates.oneGameOwnerGradeAllowed).toBe(false);
    expect(draftMatchupSpec.hardGates.currentMatchContextOnly).toBe(true);
  });

  it("includes required no-call signals", () => {
    expect(draftMatchupSpec.v1NoCallSignals).toEqual(
      expect.arrayContaining([
        "one_game_only",
        "matchup_sample_too_small",
        "matchup_class_untrusted",
        "patch_context_mismatch",
      ]),
    );
  });

  it("forbids draft overclaims", () => {
    const forbiddenClaims = draftMatchupSpec.forbiddenClaims.join(" ");

    expect(forbiddenClaims).toMatch(/bad matchup/i);
    expect(forbiddenClaims).toMatch(/counterpick diff/i);
    expect(forbiddenClaims).toMatch(/draft lost the game/i);
  });

  it("lists required stronger owner concepts", () => {
    expect(draftMatchupSpec.strongerOwnerConcepts).toEqual(
      expect.arrayContaining([
        "champion_comfort",
        "lane_stability",
        "early_economy",
      ]),
    );
  });
});
