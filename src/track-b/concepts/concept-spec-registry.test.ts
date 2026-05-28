import { describe, expect, it } from "vitest";

import conceptRegistrySource from "./concept-registry.ts?raw";
import {
  conceptSpecRegistry,
  getConceptSpec,
  hasConceptSpec,
} from "./concept-spec-registry";
import { deathTimingSpec } from "./death-timing/death-timing.definition";
import { objectiveSetupSpec } from "./objective-setup/objective-setup.definition";
import { shutdownHandlingSpec } from "./shutdown-handling/shutdown-handling.definition";

describe("conceptSpecRegistry", () => {
  it("includes deep concept specs", () => {
    expect(conceptSpecRegistry.death_timing).toBe(deathTimingSpec);
    expect(conceptSpecRegistry.objective_setup).toBe(objectiveSetupSpec);
    expect(conceptSpecRegistry.shutdown_handling).toBe(shutdownHandlingSpec);
  });

  it("returns registered specs", () => {
    expect(getConceptSpec("death_timing")).toBe(deathTimingSpec);
    expect(getConceptSpec("objective_setup")).toBe(objectiveSetupSpec);
    expect(getConceptSpec("shutdown_handling")).toBe(shutdownHandlingSpec);
  });

  it("reports registered concepts as having deep specs", () => {
    expect(hasConceptSpec("death_timing")).toBe(true);
    expect(hasConceptSpec("objective_setup")).toBe(true);
    expect(hasConceptSpec("shutdown_handling")).toBe(true);
  });

  it("reports known concepts without deep specs as missing", () => {
    expect(hasConceptSpec("early_economy")).toBe(false);
    expect(getConceptSpec("early_economy")).toBeNull();
  });

  it("keeps the lightweight concept registry independent from deep specs", () => {
    expect(conceptRegistrySource).not.toContain("concept-spec-registry");
  });
});
