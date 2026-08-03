import { describe, expect, it } from "vitest";

import type { DetectorContext, DetectorLaneCheckpoint } from "../core/detector.types";
import { detectLaneStabilityConcept } from "./lane-stability.detector";

function createCheckpoint(
  overrides: Partial<DetectorLaneCheckpoint> = {},
): DetectorLaneCheckpoint {
  return {
    minute: 10,
    role: "mid",
    pairingConfidence: "high",
    csDeltaVsOpponent: -18,
    goldDeltaVsOpponent: -650,
    xpDeltaVsOpponent: -450,
    evidenceAtomIds: [`lane-checkpoint-${overrides.minute ?? 10}`],
    ...overrides,
  };
}

function createContext(laneCheckpoints: DetectorLaneCheckpoint[]): DetectorContext {
  return { laneCheckpoints };
}

describe("detectLaneStabilityConcept", () => {
  it("forms a lane_stability candidate from a clean likely counterpart gap", () => {
    const result = detectLaneStabilityConcept(createContext([createCheckpoint()]));

    expect(result.episodes.map((episode) => episode.episodeType)).toEqual(
      expect.arrayContaining(["lane_checkpoint_deficit", "lane_opponent_checkpoint_gap"]),
    );
    expect(result.ownerResolution.primaryOwner).toBe("lane_stability");
  });

  it("no-calls ambiguous pairing", () => {
    const result = detectLaneStabilityConcept(
      createContext([createCheckpoint({ pairingConfidence: "ambiguous" })]),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "lane_opponent_uncertain",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("defers early death-led collapse toward death_timing", () => {
    const result = detectLaneStabilityConcept(
      createContext([createCheckpoint({ firstDeathLedCollapse: true })]),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "first_death_lane_collapse",
    );
    expect(result.candidates.some((candidate) => candidate.handoffTo === "death_timing")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("suppresses lane blame when weakside or tradeoff evidence is meaningful", () => {
    const result = detectLaneStabilityConcept(
      createContext([createCheckpoint({ weaksideTradeoff: "meaningful" })]),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "weakside_tradeoff_positive",
    );
    expect(result.candidates.some((candidate) => candidate.status === "suppressed")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("distinguishes persistence from recovery", () => {
    const persistentResult = detectLaneStabilityConcept(
      createContext([
        createCheckpoint({ minute: 10 }),
        createCheckpoint({ minute: 15, evidenceAtomIds: ["lane-checkpoint-15"] }),
      ]),
    );
    const recoveredResult = detectLaneStabilityConcept(
      createContext([
        createCheckpoint({ minute: 10 }),
        createCheckpoint({
          minute: 15,
          csDeltaVsOpponent: 4,
          goldDeltaVsOpponent: 100,
          xpDeltaVsOpponent: 50,
          evidenceAtomIds: ["lane-checkpoint-15"],
        }),
      ]),
    );

    expect(persistentResult.episodes.map((episode) => episode.episodeType)).toContain(
      "lane_deficit_persisted",
    );
    expect(recoveredResult.episodes.map((episode) => episode.episodeType)).toContain(
      "lane_deficit_recovered",
    );
  });

  it("keeps bot or duo-lane ambiguity conservative", () => {
    const result = detectLaneStabilityConcept(
      createContext([
        createCheckpoint({
          role: "adc",
          pairingConfidence: "medium",
          botDuoAmbiguous: true,
        }),
      ]),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "support_adc_pairing_ambiguous",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });
});
