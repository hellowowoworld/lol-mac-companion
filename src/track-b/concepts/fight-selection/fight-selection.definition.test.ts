import { describe, expect, it } from "vitest";

import { fightSelectionSpec } from "./fight-selection.definition";

describe("fightSelectionSpec", () => {
  it("uses the canonical fight_selection concept ID", () => {
    expect(fightSelectionSpec.conceptId).toBe("fight_selection");
  });

  it("includes V1 positive fight selection episodes", () => {
    expect(fightSelectionSpec.v1PositiveEpisodes).toEqual(
      expect.arrayContaining([
        "objective_fight_absence",
        "absent_from_meaningful_fight",
        "late_rotation_to_fight",
      ]),
    );
  });

  it("keeps low KP context guarded and support-only", () => {
    expect(fightSelectionSpec.v1GuardedPositiveEpisodes).toContain(
      "low_kp_context_signal",
    );
    expect(fightSelectionSpec.v1SupportOnlySignals).toContain(
      "low_kp_context_signal",
    );
    expect(fightSelectionSpec.hardGates.lowKillParticipationAloneCanOwn).toBe(
      false,
    );
  });

  it("includes required no-call signals", () => {
    expect(fightSelectionSpec.v1NoCallSignals).toEqual(
      expect.arrayContaining([
        "low_kp_only",
        "fight_joinability_unknown",
        "fight_cluster_ambiguous",
        "teamfight_positioning_requires_replay",
      ]),
    );
  });

  it("keeps V1 objective/structure-centered and excludes generic skirmish ownership", () => {
    expect(
      fightSelectionSpec.hardGates.v1ObjectiveOrStructureFightCentered,
    ).toBe(true);
    expect(fightSelectionSpec.hardGates.genericSkirmishesCanOwnInV1).toBe(
      false,
    );
  });

  it("requires replay/video or strong context for target/positioning/spacing claims", () => {
    expect(
      fightSelectionSpec.hardGates
        .targetSelectionPositioningSpacingRequireReplayOrStrongContext,
    ).toBe(true);
  });

  it("forbids teamfighting and positioning overclaims", () => {
    const forbiddenClaims = fightSelectionSpec.forbiddenClaims.join(" ");

    expect(forbiddenClaims).toMatch(/low KP means bad teamfighting/i);
    expect(forbiddenClaims).toMatch(/bad teamfighting/i);
    expect(forbiddenClaims).toMatch(/mispositioned/i);
    expect(forbiddenClaims).toMatch(/should always join/i);
  });
});
