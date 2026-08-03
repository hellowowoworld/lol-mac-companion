import { describe, expect, it } from "vitest";

import {
  buildConceptCandidate,
  buildDerivedEpisode,
  buildDetectorNoCall,
  buildDetectorRunResult,
} from "./detector.builders";

describe("detector runtime builders", () => {
  it("creates well-formed derived episodes", () => {
    const episode = buildDerivedEpisode({
      conceptId: "death_timing",
      episodeType: "pre_objective_death",
      evidenceAtomIds: ["death-600", "objective-660"],
    });

    expect(episode.conceptId).toBe("death_timing");
    expect(episode.episodeType).toBe("pre_objective_death");
    expect(episode.evidenceAtomIds).toEqual(["death-600", "objective-660"]);
    expect(episode.confidence.label).toBe("medium");
  });

  it("creates owner candidates with secondary tags", () => {
    const candidate = buildConceptCandidate({
      conceptId: "objective_setup",
      episodeIds: ["episode-1"],
      evidenceAtomIds: ["objective-660"],
      secondaryConceptIds: ["death_timing", "vision_fog"],
      reason: "Fixture candidate.",
      score: 0.7,
    });

    expect(candidate.status).toBe("owner_candidate");
    expect(candidate.secondaryConceptIds).toEqual(["death_timing", "vision_fog"]);
    expect(candidate.confidence.label).toBe("medium");
  });

  it("preserves no-call reason and concept context", () => {
    const noCall = buildDetectorNoCall({
      conceptId: "objective_setup",
      reason: "contestability_unknown",
      context: "Contestability was not clean enough.",
      evidenceAtomIds: ["objective-660"],
    });

    expect(noCall.conceptId).toBe("objective_setup");
    expect(noCall.reason).toBe("contestability_unknown");
    expect(noCall.context).toContain("Contestability");
  });

  it("integrates owner resolution with one owner and capped secondary tags", () => {
    const result = buildDetectorRunResult({
      conceptId: "objective_setup",
      evidenceAtoms: [],
      relationEdges: [],
      episodes: [],
      noCalls: [],
      candidates: [
        buildConceptCandidate({
          conceptId: "objective_setup",
          episodeIds: ["episode-1"],
          evidenceAtomIds: ["objective-660"],
          secondaryConceptIds: ["death_timing", "vision_fog", "side_rotation"],
          reason: "Fixture owner.",
          score: 0.8,
        }),
      ],
    });

    expect(result.ownerResolution.primaryOwner).toBe("objective_setup");
    expect(result.ownerResolution.secondaryTags).toEqual(["death_timing", "vision_fog"]);
  });
});
