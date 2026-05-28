import type { ConceptId } from "../concept.types";
import type {
  ConceptDebugPayload,
  ConceptDetectionContext,
  ConceptDetectionResult,
  ConceptNoCall,
} from "./concept-detection.types";
import type {
  ConceptDetectorRegistry,
  ConceptDetectorRunResult,
} from "./concept-detector.types";

type RunConceptDetectorsParams = {
  context: ConceptDetectionContext;
  registry: ConceptDetectorRegistry;
  specs: Partial<Record<ConceptId, unknown>>;
  conceptIds?: ConceptId[];
};

function createRunnerNoCall(
  conceptId: ConceptId,
  reason: string,
  debug?: unknown,
): ConceptNoCall {
  return {
    conceptId,
    reason,
    evidenceAtomIds: [],
    confidence: "no_call",
    debug,
  };
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}

export function createEmptyConceptDetectionResult(
  conceptId: ConceptId,
): ConceptDetectionResult {
  return {
    conceptId,
    evidenceAtoms: [],
    relationEdges: [],
    episodes: [],
    noCalls: [],
    debugPayloads: [],
    confidence: "no_call",
  };
}

export function runConceptDetectors({
  context,
  registry,
  specs,
  conceptIds,
}: RunConceptDetectorsParams): ConceptDetectorRunResult {
  const idsToRun =
    conceptIds ??
    (Object.keys(registry) as ConceptId[]);
  const results: ConceptDetectionResult[] = [];
  const noCalls: ConceptNoCall[] = [];
  const debugPayloads: ConceptDebugPayload[] = [];

  for (const conceptId of idsToRun) {
    const detector = registry[conceptId];

    if (!detector) {
      continue;
    }

    const spec = specs[conceptId];

    if (spec === undefined) {
      noCalls.push(createRunnerNoCall(conceptId, "concept_spec_missing"));
      continue;
    }

    try {
      const result = detector(context, { conceptId, spec });

      results.push(result);
      noCalls.push(...result.noCalls);
      debugPayloads.push(...result.debugPayloads);
    } catch (error) {
      noCalls.push(
        createRunnerNoCall(conceptId, "detector_exception", {
          message: getErrorMessage(error),
        }),
      );
    }
  }

  return {
    results,
    noCalls,
    debugPayloads,
  };
}
