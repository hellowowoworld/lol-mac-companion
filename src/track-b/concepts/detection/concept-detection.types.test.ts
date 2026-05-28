import { describe, expect, it } from "vitest";

import type {
  ConceptDetectionResult,
  DerivedConceptEpisode,
} from "./concept-detection.types";
import type {
  ConceptDetector,
  ConceptDetectorSpec,
} from "./concept-detector.types";
import type { EvidenceAtom, RelationEdge } from "../concept.types";

describe("concept detection framework types", () => {
  it("supports typed concept detection fixtures", () => {
    const evidenceAtom: EvidenceAtom = {
      id: "atom-1",
      kind: "measured_fact",
      label: "Death before dragon",
      source: "timeline",
      confidence: "medium",
    };
    const relationEdge: RelationEdge = {
      id: "edge-1",
      templateId: "pre_objective_death_to_setup_cost",
      fromEvidenceAtomIds: [evidenceAtom.id],
      toConceptId: "objective_setup",
      secondaryConceptIds: ["death_timing"],
      confidenceDelta: 0.2,
    };
    const episode: DerivedConceptEpisode = {
      id: "episode-1",
      conceptId: "objective_setup",
      episodeType: "pre_objective_death",
      ownerStatus: "owner",
      secondaryConceptIds: ["death_timing"],
      evidenceAtomIds: [evidenceAtom.id],
      relationEdgeIds: [relationEdge.id],
      confidence: "medium",
      scope: "single_match",
    };
    const result: ConceptDetectionResult = {
      conceptId: "objective_setup",
      evidenceAtoms: [evidenceAtom],
      relationEdges: [relationEdge],
      episodes: [episode],
      noCalls: [
        {
          conceptId: "wave_state",
          reason: "wave_state_not_observable",
          evidenceAtomIds: [],
          confidence: "no_call",
        },
      ],
      debugPayloads: [
        {
          id: "debug-1",
          conceptId: "objective_setup",
          detectorVersion: "fixture",
          requiredAtomsPresent: [evidenceAtom.id],
        },
      ],
      confidence: "medium",
    };

    expect(result.episodes[0]?.ownerStatus).toBe("owner");
    expect(result.noCalls[0]?.confidence).toBe("no_call");
    expect(result.episodes[0]?.scope).toBe("single_match");
  });

  it("supports the detector function contract", () => {
    const detectorSpec: ConceptDetectorSpec<{ enabled: boolean }> = {
      conceptId: "objective_setup",
      spec: { enabled: true },
    };
    const fakeDetector: ConceptDetector<{ enabled: boolean }> = (
      _context,
      spec,
    ) => ({
      conceptId: spec.conceptId,
      evidenceAtoms: [],
      relationEdges: [],
      episodes: [],
      noCalls: [
        {
          conceptId: spec.conceptId,
          reason: "fixture_no_call",
          evidenceAtomIds: [],
          confidence: "no_call",
        },
      ],
      debugPayloads: [],
      confidence: "no_call",
    });

    const result = fakeDetector({}, detectorSpec);

    expect(result.conceptId).toBe("objective_setup");
    expect(result.confidence).toBe("no_call");
  });
});
