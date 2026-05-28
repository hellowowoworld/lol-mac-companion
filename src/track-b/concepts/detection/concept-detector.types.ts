import type { ConceptId } from "../concept.types";
import type {
  ConceptDebugPayload,
  ConceptDetectionContext,
  ConceptDetectionResult,
  ConceptNoCall,
} from "./concept-detection.types";

export interface ConceptDetectorSpec<TSpec = unknown> {
  conceptId: ConceptId;
  spec: TSpec;
}

export type ConceptDetector<TSpec = unknown> = (
  context: ConceptDetectionContext,
  detectorSpec: ConceptDetectorSpec<TSpec>,
) => ConceptDetectionResult;

export type ConceptDetectorRegistry = Partial<
  Record<ConceptId, ConceptDetector>
>;

export interface ConceptDetectorRunResult {
  results: ConceptDetectionResult[];
  noCalls: ConceptNoCall[];
  debugPayloads: ConceptDebugPayload[];
}
