import { describe, expect, it } from "vitest";

import type { ImportedMatchSummary } from "../../coaching/match-analysis.types";
import type {
  TimelineAnalysisSummary,
  TimelineDeathEvent,
} from "../../coaching/timeline-analysis.types";
import type { DetectorContext, DetectorEconomyCheckpoint } from "../core/detector.types";
import { detectEarlyEconomyConcept } from "./early-economy.detector";

const baseMatch: ImportedMatchSummary = {
  matchId: "MATCH-ECONOMY-1",
  gameDurationSeconds: 1800,
  queueType: "ranked_solo",
  player: {
    championName: "Orianna",
    role: "mid",
    teamSide: "blue",
    result: "loss",
    kills: 2,
    deaths: 4,
    assists: 5,
  },
  participants: [],
};

function createCheckpoint(
  overrides: Partial<DetectorEconomyCheckpoint>,
): DetectorEconomyCheckpoint {
  return {
    minute: 10,
    cs: 42,
    totalGold: 3200,
    xp: 4300,
    level: 8,
    baselineCs: 68,
    baselineGold: 4100,
    baselineXp: 5000,
    baselineLevel: 9,
    baselineScope: "role_specific",
    roleAwareBaseline: true,
    evidenceAtomIds: [`checkpoint-${overrides.minute ?? 10}`],
    ...overrides,
  };
}

function createDeath(overrides: Partial<TimelineDeathEvent>): TimelineDeathEvent {
  return {
    timestampSeconds: 480,
    phase: "early",
    victimParticipantId: 1,
    region: "mid_lane",
    ...overrides,
  };
}

function createTimeline(deaths: TimelineDeathEvent[] = []): TimelineAnalysisSummary {
  return {
    matchId: "MATCH-ECONOMY-1",
    playerParticipantId: 1,
    playerTimeline: {
      participantId: 1,
      deaths,
      objectiveEvents: [],
    },
    allDeathEvents: deaths,
    allObjectiveEvents: [],
  };
}

function createContext(overrides: Partial<DetectorContext>): DetectorContext {
  return {
    match: baseMatch,
    timeline: createTimeline(),
    ...overrides,
  };
}

describe("detectEarlyEconomyConcept", () => {
  it("forms an early_economy owner candidate for a severe aligned checkpoint deficit", () => {
    const result = detectEarlyEconomyConcept(
      createContext({
        economyCheckpoints: [createCheckpoint({ minute: 10 })],
      }),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "low_checkpoint_economy",
    );
    expect(result.ownerResolution.primaryOwner).toBe("early_economy");
  });

  it("strengthens ownership when deficit persists across checkpoints", () => {
    const result = detectEarlyEconomyConcept(
      createContext({
        economyCheckpoints: [
          createCheckpoint({ minute: 10, evidenceAtomIds: ["checkpoint-10"] }),
          createCheckpoint({
            minute: 15,
            cs: 70,
            baselineCs: 95,
            totalGold: 4800,
            baselineGold: 5900,
            evidenceAtomIds: ["checkpoint-15"],
          }),
        ],
      }),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "economy_deficit_persisted",
    );
    expect(result.ownerResolution.primaryOwner).toBe("early_economy");
  });

  it("uses recovery as positive context instead of fake blame", () => {
    const result = detectEarlyEconomyConcept(
      createContext({
        economyCheckpoints: [
          createCheckpoint({
            minute: 10,
            cs: 53,
            baselineCs: 66,
            totalGold: 3900,
            baselineGold: 4200,
            xp: 4900,
            baselineXp: 5000,
            level: 9,
            baselineLevel: 9,
            evidenceAtomIds: ["checkpoint-10"],
          }),
          createCheckpoint({
            minute: 15,
            cs: 101,
            baselineCs: 96,
            totalGold: 6100,
            baselineGold: 5900,
            xp: 7100,
            baselineXp: 7000,
            level: 11,
            baselineLevel: 11,
            evidenceAtomIds: ["checkpoint-15"],
          }),
        ],
      }),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "economy_recovered_after_deficit",
    );
    expect(result.candidates.some((candidate) => candidate.status === "support_only")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("suppresses a mild dip when a concrete positive tradeoff exists", () => {
    const result = detectEarlyEconomyConcept(
      createContext({
        economyCheckpoints: [
          createCheckpoint({
            minute: 10,
            cs: 53,
            baselineCs: 66,
            totalGold: 4000,
            baselineGold: 4200,
            xp: 4900,
            baselineXp: 5000,
            level: 9,
            baselineLevel: 9,
            tradeoff: "meaningful",
          }),
        ],
      }),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "roam_tradeoff_positive",
    );
    expect(result.candidates.some((candidate) => candidate.status === "suppressed")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("no-calls support without a role-aware cohort", () => {
    const result = detectEarlyEconomyConcept(
      createContext({
        match: {
          ...baseMatch,
          player: { ...baseMatch.player, role: "support" },
        },
        economyCheckpoints: [
          createCheckpoint({
            baselineScope: "fallback",
            roleAwareBaseline: false,
          }),
        ],
      }),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "role_aware_cohort_missing",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("redirects a death-broken economy window toward death_timing instead of forcing ownership", () => {
    const result = detectEarlyEconomyConcept(
      createContext({
        timeline: createTimeline([createDeath({ timestampSeconds: 480 })]),
        economyCheckpoints: [
          createCheckpoint({
            minute: 10,
            cs: 53,
            baselineCs: 66,
            totalGold: 3900,
            baselineGold: 4200,
            xp: 4900,
            baselineXp: 5000,
            level: 9,
            baselineLevel: 9,
          }),
        ],
      }),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "death_broke_economy_window",
    );
    expect(result.candidates.some((candidate) => candidate.handoffTo === "death_timing")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });
});
