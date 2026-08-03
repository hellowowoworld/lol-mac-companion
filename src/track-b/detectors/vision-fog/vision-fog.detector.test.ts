import { describe, expect, it } from "vitest";

import type { DetectorContext, DetectorVisionFogContext } from "../core/detector.types";
import { detectVisionFogConcept } from "./vision-fog.detector";

function createFogContext(
  overrides: Partial<DetectorVisionFogContext> = {},
): DetectorVisionFogContext {
  return {
    deathTimestampSeconds: 720,
    exposureKind: "river",
    evidenceAtomIds: ["death-720", "vision-region-context"],
    ...overrides,
  };
}

function createContext(visionFogContexts: DetectorVisionFogContext[]): DetectorContext {
  return { visionFogContexts };
}

describe("detectVisionFogConcept", () => {
  it("forms a vision_fog candidate from river/objective/enemy-jungle death buckets", () => {
    const river = detectVisionFogConcept(createContext([createFogContext({ exposureKind: "river" })]));
    const objective = detectVisionFogConcept(
      createContext([createFogContext({ exposureKind: "objective_approach" })]),
    );
    const enemyJungle = detectVisionFogConcept(
      createContext([createFogContext({ exposureKind: "enemy_jungle_entry" })]),
    );

    expect(river.episodes.map((episode) => episode.episodeType)).toContain(
      "river_fog_death",
    );
    expect(objective.episodes.map((episode) => episode.episodeType)).toContain(
      "objective_approach_death",
    );
    expect(enemyJungle.episodes.map((episode) => episode.episodeType)).toContain(
      "enemy_jungle_entry_death",
    );
    expect(river.ownerResolution.primaryOwner).toBe("vision_fog");
  });

  it("strengthens output with repeated region pattern support", () => {
    const result = detectVisionFogConcept(
      createContext([createFogContext({ repeatedRegionCount: 3 })]),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "repeated_fog_region_death",
    );
    expect(result.ownerResolution.primaryOwner).toBe("vision_fog");
  });

  it("weakens or blocks ownership when ward data is anomalous", () => {
    const result = detectVisionFogConcept(
      createContext([createFogContext({ wardDataAnomalous: true })]),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain("ward_data_anomaly");
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("hands off explicit jungle involvement instead of owning", () => {
    const result = detectVisionFogConcept(
      createContext([createFogContext({ explicitJungleInvolvement: true })]),
    );

    expect(result.candidates.some((candidate) => candidate.handoffTo === "jungle_pressure")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("no-calls dense teamfight ambiguity", () => {
    const result = detectVisionFogConcept(
      createContext([createFogContext({ denseTeamfight: true })]),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "teamfight_positioning_requires_replay",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("does not own vision-score-only evidence", () => {
    const result = detectVisionFogConcept(
      createContext([
        createFogContext({
          deathTimestampSeconds: undefined,
          visionScoreOnly: true,
          exposureKind: "unknown",
        }),
      ]),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain("vision_score_only");
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });
});
