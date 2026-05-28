import { describe, expect, it } from "vitest";

import conceptRegistrySource from "./concept-registry.ts?raw";
import {
  conceptSpecRegistry,
  getConceptSpec,
  hasConceptSpec,
} from "./concept-spec-registry";
import { objectiveSetupSpec } from "./objective-setup/objective-setup.definition";

describe("conceptSpecRegistry", () => {
  it("includes objective_setup", () => {
    expect(conceptSpecRegistry.objective_setup).toBe(objectiveSetupSpec);
  });

  it("returns the objective setup spec", () => {
    expect(getConceptSpec("objective_setup")).toBe(objectiveSetupSpec);
  });

  it("reports objective_setup as having a deep spec", () => {
    expect(hasConceptSpec("objective_setup")).toBe(true);
  });

  it("reports known concepts without deep specs as missing", () => {
    expect(hasConceptSpec("death_timing")).toBe(false);
    expect(getConceptSpec("death_timing")).toBeNull();
  });

  it("keeps the lightweight concept registry independent from deep specs", () => {
    expect(conceptRegistrySource).not.toContain("concept-spec-registry");
  });
});
