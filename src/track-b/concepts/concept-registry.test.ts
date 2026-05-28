import { describe, expect, it } from "vitest";

import { conceptRegistry } from "./concept-registry";
import { conceptIds } from "./concept.types";

describe("conceptRegistry", () => {
  it("has a registry entry for every ConceptId", () => {
    expect(Object.keys(conceptRegistry).sort()).toEqual([...conceptIds].sort());
  });

  it("keeps every registry entry id aligned with its key", () => {
    for (const conceptId of conceptIds) {
      expect(conceptRegistry[conceptId].id).toBe(conceptId);
    }
  });

  it("marks focus_adherence and session_quality as meta concepts", () => {
    expect(conceptRegistry.focus_adherence.layer).toBe("meta");
    expect(conceptRegistry.session_quality.layer).toBe("meta");
  });

  it("gives every gameplay concept forbidden claims", () => {
    for (const conceptId of conceptIds) {
      const definition = conceptRegistry[conceptId];

      if (definition.layer === "gameplay") {
        expect(definition.forbiddenClaims.length).toBeGreaterThan(0);
        expect(definition.forbiddenClaims).toEqual(
          expect.arrayContaining([
            "Do not say bad macro.",
            "Do not say die less.",
            "Do not say map awareness as a generic diagnosis.",
            "Do not say you threw.",
          ]),
        );
      }
    }
  });

  it("keeps objective_trade in v1_5", () => {
    expect(conceptRegistry.objective_trade.phase).toBe("v1_5");
  });

  it("does not make wave_state a primary V1 concept", () => {
    expect({
      phase: conceptRegistry.wave_state.phase,
      surface: conceptRegistry.wave_state.surface,
    }).not.toEqual({
      phase: "v1",
      surface: "primary",
    });
  });

  it("uses lower_snake_case concept IDs, not SCREAMING_SNAKE", () => {
    for (const conceptId of conceptIds) {
      expect(conceptId).toMatch(/^[a-z]+(?:_[a-z]+)*$/);
      expect(conceptId).not.toMatch(/[A-Z]/);
    }
  });
});
