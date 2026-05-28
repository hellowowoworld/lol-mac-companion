import { describe, expect, it } from "vitest";

import conceptRegistrySource from "./concept-registry.ts?raw";
import {
  conceptSpecRegistry,
  getConceptSpec,
  hasConceptSpec,
} from "./concept-spec-registry";
import { deathTimingSpec } from "./death-timing/death-timing.definition";
import { earlyEconomySpec } from "./early-economy/early-economy.definition";
import { objectiveSetupSpec } from "./objective-setup/objective-setup.definition";
import { resetTempoSpec } from "./reset-tempo/reset-tempo.definition";
import { shutdownHandlingSpec } from "./shutdown-handling/shutdown-handling.definition";
import { waveStateSpec } from "./wave-state/wave-state.definition";

describe("conceptSpecRegistry", () => {
  it("includes deep concept specs", () => {
    expect(conceptSpecRegistry.death_timing).toBe(deathTimingSpec);
    expect(conceptSpecRegistry.early_economy).toBe(earlyEconomySpec);
    expect(conceptSpecRegistry.objective_setup).toBe(objectiveSetupSpec);
    expect(conceptSpecRegistry.reset_tempo).toBe(resetTempoSpec);
    expect(conceptSpecRegistry.shutdown_handling).toBe(shutdownHandlingSpec);
    expect(conceptSpecRegistry.wave_state).toBe(waveStateSpec);
  });

  it("returns registered specs", () => {
    expect(getConceptSpec("death_timing")).toBe(deathTimingSpec);
    expect(getConceptSpec("early_economy")).toBe(earlyEconomySpec);
    expect(getConceptSpec("objective_setup")).toBe(objectiveSetupSpec);
    expect(getConceptSpec("reset_tempo")).toBe(resetTempoSpec);
    expect(getConceptSpec("shutdown_handling")).toBe(shutdownHandlingSpec);
    expect(getConceptSpec("wave_state")).toBe(waveStateSpec);
  });

  it("reports registered concepts as having deep specs", () => {
    expect(hasConceptSpec("death_timing")).toBe(true);
    expect(hasConceptSpec("early_economy")).toBe(true);
    expect(hasConceptSpec("objective_setup")).toBe(true);
    expect(hasConceptSpec("reset_tempo")).toBe(true);
    expect(hasConceptSpec("shutdown_handling")).toBe(true);
    expect(hasConceptSpec("wave_state")).toBe(true);
  });

  it("reports known concepts without deep specs as missing", () => {
    expect(hasConceptSpec("lane_stability")).toBe(false);
    expect(getConceptSpec("lane_stability")).toBeNull();
  });

  it("keeps the lightweight concept registry independent from deep specs", () => {
    expect(conceptRegistrySource).not.toContain("concept-spec-registry");
  });
});
