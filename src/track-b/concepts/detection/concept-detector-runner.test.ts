import { describe, expect, it } from "vitest";

import type { ConceptId } from "../concept.types";
import type { ConceptDetectionResult } from "./concept-detection.types";
import type { ConceptDetectorRegistry } from "./concept-detector.types";
import {
  createEmptyConceptDetectionResult,
  runConceptDetectors,
} from "./concept-detector-runner";

function createResult(conceptId: ConceptId): ConceptDetectionResult {
  return {
    ...createEmptyConceptDetectionResult(conceptId),
    confidence: "medium",
    noCalls: [
      {
        conceptId,
        reason: "detector_no_call",
        evidenceAtomIds: [],
        confidence: "no_call",
      },
    ],
    debugPayloads: [
      {
        id: `${conceptId}-debug`,
        conceptId,
        detectorVersion: "test",
      },
    ],
  };
}

describe("runConceptDetectors", () => {
  it("returns empty output for an empty registry", () => {
    const result = runConceptDetectors({
      context: {},
      registry: {},
      specs: {},
    });

    expect(result.results).toEqual([]);
    expect(result.noCalls).toEqual([]);
    expect(result.debugPayloads).toEqual([]);
  });

  it("runs one detector with a spec and returns its result", () => {
    const registry: ConceptDetectorRegistry = {
      objective_setup: (_context, detectorSpec) =>
        createResult(detectorSpec.conceptId),
    };
    const result = runConceptDetectors({
      context: {},
      registry,
      specs: { objective_setup: { enabled: true } },
    });

    expect(result.results).toHaveLength(1);
    expect(result.results[0]?.conceptId).toBe("objective_setup");
  });

  it("creates a concept_spec_missing no-call when a detector has no spec", () => {
    const registry: ConceptDetectorRegistry = {
      objective_setup: (_context, detectorSpec) =>
        createResult(detectorSpec.conceptId),
    };
    const result = runConceptDetectors({
      context: {},
      registry,
      specs: {},
    });

    expect(result.results).toEqual([]);
    expect(result.noCalls).toEqual([
      {
        conceptId: "objective_setup",
        reason: "concept_spec_missing",
        evidenceAtomIds: [],
        confidence: "no_call",
      },
    ]);
  });

  it("converts thrown detector errors into detector_exception no-calls", () => {
    const registry: ConceptDetectorRegistry = {
      objective_setup: () => {
        throw new Error("fixture boom");
      },
    };
    const result = runConceptDetectors({
      context: {},
      registry,
      specs: { objective_setup: { enabled: true } },
    });

    expect(result.results).toEqual([]);
    expect(result.noCalls[0]?.conceptId).toBe("objective_setup");
    expect(result.noCalls[0]?.reason).toBe("detector_exception");
    expect(result.noCalls[0]?.debug).toEqual({ message: "fixture boom" });
  });

  it("filters detectors by conceptIds", () => {
    const registry: ConceptDetectorRegistry = {
      death_timing: (_context, detectorSpec) =>
        createResult(detectorSpec.conceptId),
      objective_setup: (_context, detectorSpec) =>
        createResult(detectorSpec.conceptId),
    };
    const result = runConceptDetectors({
      context: {},
      registry,
      specs: {
        death_timing: { enabled: true },
        objective_setup: { enabled: true },
      },
      conceptIds: ["objective_setup"],
    });

    expect(result.results).toHaveLength(1);
    expect(result.results[0]?.conceptId).toBe("objective_setup");
  });

  it("flattens no-calls and debug payloads from detector results", () => {
    const registry: ConceptDetectorRegistry = {
      objective_setup: (_context, detectorSpec) =>
        createResult(detectorSpec.conceptId),
    };
    const result = runConceptDetectors({
      context: {},
      registry,
      specs: { objective_setup: { enabled: true } },
    });

    expect(result.noCalls).toEqual([
      {
        conceptId: "objective_setup",
        reason: "detector_no_call",
        evidenceAtomIds: [],
        confidence: "no_call",
      },
    ]);
    expect(result.debugPayloads).toEqual([
      {
        id: "objective_setup-debug",
        conceptId: "objective_setup",
        detectorVersion: "test",
      },
    ]);
  });
});
