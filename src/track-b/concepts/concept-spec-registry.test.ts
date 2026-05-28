import { describe, expect, it } from "vitest";

import conceptRegistrySource from "./concept-registry.ts?raw";
import {
  conceptSpecRegistry,
  getConceptSpec,
  hasConceptSpec,
} from "./concept-spec-registry";
import { deathTimingSpec } from "./death-timing/death-timing.definition";
import { draftMatchupSpec } from "./draft-matchup/draft-matchup.definition";
import { earlyEconomySpec } from "./early-economy/early-economy.definition";
import { fightSelectionSpec } from "./fight-selection/fight-selection.definition";
import { junglePressureSpec } from "./jungle-pressure/jungle-pressure.definition";
import { laneStabilitySpec } from "./lane-stability/lane-stability.definition";
import { objectiveSetupSpec } from "./objective-setup/objective-setup.definition";
import { resetTempoSpec } from "./reset-tempo/reset-tempo.definition";
import { shutdownHandlingSpec } from "./shutdown-handling/shutdown-handling.definition";
import { sideRotationSpec } from "./side-rotation/side-rotation.definition";
import { visionFogSpec } from "./vision-fog/vision-fog.definition";
import { waveStateSpec } from "./wave-state/wave-state.definition";

describe("conceptSpecRegistry", () => {
  it("includes deep concept specs", () => {
    expect(conceptSpecRegistry.death_timing).toBe(deathTimingSpec);
    expect(conceptSpecRegistry.draft_matchup).toBe(draftMatchupSpec);
    expect(conceptSpecRegistry.early_economy).toBe(earlyEconomySpec);
    expect(conceptSpecRegistry.fight_selection).toBe(fightSelectionSpec);
    expect(conceptSpecRegistry.jungle_pressure).toBe(junglePressureSpec);
    expect(conceptSpecRegistry.lane_stability).toBe(laneStabilitySpec);
    expect(conceptSpecRegistry.objective_setup).toBe(objectiveSetupSpec);
    expect(conceptSpecRegistry.reset_tempo).toBe(resetTempoSpec);
    expect(conceptSpecRegistry.shutdown_handling).toBe(shutdownHandlingSpec);
    expect(conceptSpecRegistry.side_rotation).toBe(sideRotationSpec);
    expect(conceptSpecRegistry.vision_fog).toBe(visionFogSpec);
    expect(conceptSpecRegistry.wave_state).toBe(waveStateSpec);
  });

  it("returns registered specs", () => {
    expect(getConceptSpec("death_timing")).toBe(deathTimingSpec);
    expect(getConceptSpec("draft_matchup")).toBe(draftMatchupSpec);
    expect(getConceptSpec("early_economy")).toBe(earlyEconomySpec);
    expect(getConceptSpec("fight_selection")).toBe(fightSelectionSpec);
    expect(getConceptSpec("jungle_pressure")).toBe(junglePressureSpec);
    expect(getConceptSpec("lane_stability")).toBe(laneStabilitySpec);
    expect(getConceptSpec("objective_setup")).toBe(objectiveSetupSpec);
    expect(getConceptSpec("reset_tempo")).toBe(resetTempoSpec);
    expect(getConceptSpec("shutdown_handling")).toBe(shutdownHandlingSpec);
    expect(getConceptSpec("side_rotation")).toBe(sideRotationSpec);
    expect(getConceptSpec("vision_fog")).toBe(visionFogSpec);
    expect(getConceptSpec("wave_state")).toBe(waveStateSpec);
  });

  it("reports registered concepts as having deep specs", () => {
    expect(hasConceptSpec("death_timing")).toBe(true);
    expect(hasConceptSpec("draft_matchup")).toBe(true);
    expect(hasConceptSpec("early_economy")).toBe(true);
    expect(hasConceptSpec("fight_selection")).toBe(true);
    expect(hasConceptSpec("jungle_pressure")).toBe(true);
    expect(hasConceptSpec("lane_stability")).toBe(true);
    expect(hasConceptSpec("objective_setup")).toBe(true);
    expect(hasConceptSpec("reset_tempo")).toBe(true);
    expect(hasConceptSpec("shutdown_handling")).toBe(true);
    expect(hasConceptSpec("side_rotation")).toBe(true);
    expect(hasConceptSpec("vision_fog")).toBe(true);
    expect(hasConceptSpec("wave_state")).toBe(true);
  });

  it("reports known concepts without deep specs as missing", () => {
    expect(hasConceptSpec("lead_conversion")).toBe(false);
    expect(getConceptSpec("lead_conversion")).toBeNull();
  });

  it("keeps the lightweight concept registry independent from deep specs", () => {
    expect(conceptRegistrySource).not.toContain("concept-spec-registry");
  });
});
