import { describe, expect, it } from "vitest";

import type { ImportedMatchSummary } from "../../coaching/match-analysis.types";
import type {
  TimelineAnalysisSummary,
  TimelineDeathEvent,
  TimelineObjectiveEvent,
} from "../../coaching/timeline-analysis.types";
import type { DetectorContext } from "../core/detector.types";
import { detectDeathTimingConcept } from "./death-timing.detector";

const baseMatch: ImportedMatchSummary = {
  matchId: "MATCH-1",
  gameDurationSeconds: 2100,
  queueType: "ranked_solo",
  player: {
    championName: "Ahri",
    role: "mid",
    teamSide: "blue",
    result: "loss",
    kills: 3,
    deaths: 5,
    assists: 4,
  },
  participants: [],
};

function createDeath(overrides: Partial<TimelineDeathEvent>): TimelineDeathEvent {
  return {
    timestampSeconds: 600,
    phase: "early",
    victimParticipantId: 1,
    region: "river",
    ...overrides,
  };
}

function createTimeline(params: {
  deaths: TimelineDeathEvent[];
  objectives?: TimelineObjectiveEvent[];
}): TimelineAnalysisSummary {
  return {
    matchId: "MATCH-1",
    playerParticipantId: 1,
    playerTimeline: {
      participantId: 1,
      deaths: params.deaths,
      objectiveEvents: params.objectives ?? [],
    },
    allDeathEvents: params.deaths,
    allObjectiveEvents: params.objectives ?? [],
  };
}

function createContext(overrides: Partial<DetectorContext>): DetectorContext {
  return {
    match: baseMatch,
    timeline: createTimeline({ deaths: [] }),
    ...overrides,
  };
}

describe("detectDeathTimingConcept", () => {
  it("forms a pre-objective death episode inside the configured objective window", () => {
    const result = detectDeathTimingConcept(
      createContext({
        timeline: createTimeline({
          deaths: [createDeath({ timestampSeconds: 600 })],
        }),
        objectiveOutcomes: [
          {
            timestampSeconds: 660,
            objectiveType: "dragon",
            resultForPlayerTeam: "lost",
            contestability: "clean_contestable",
            tradeValue: "none",
          },
        ],
      }),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "pre_objective_death",
    );
  });

  it("forms isolated side death when side-region death is not clustered and no trade exists", () => {
    const result = detectDeathTimingConcept(
      createContext({
        timeline: createTimeline({
          deaths: [createDeath({ timestampSeconds: 1200, phase: "mid", region: "top_lane" })],
        }),
        deathContexts: [
          {
            timestampSeconds: 1200,
            isolated: true,
            sideRegion: true,
            tradeValue: "none",
          },
        ],
      }),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "isolated_side_death",
    );
    expect(result.ownerResolution.primaryOwner).toBe("death_timing");
  });

  it("forms late-game punish death when late death is followed by map loss and no trade", () => {
    const result = detectDeathTimingConcept(
      createContext({
        timeline: createTimeline({
          deaths: [createDeath({ timestampSeconds: 1900, phase: "late", region: "river" })],
        }),
        objectiveOutcomes: [
          {
            timestampSeconds: 1940,
            objectiveType: "baron",
            resultForPlayerTeam: "lost",
            contestability: "clean_contestable",
            tradeValue: "none",
          },
        ],
      }),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "late_game_punish_death",
    );
    expect(result.candidates.some((candidate) => candidate.status === "owner_candidate")).toBe(
      true,
    );
  });

  it("uses favourable trade as weakening/suppression support", () => {
    const result = detectDeathTimingConcept(
      createContext({
        timeline: createTimeline({
          deaths: [createDeath({ timestampSeconds: 900, phase: "mid", region: "top_lane" })],
        }),
        deathContexts: [
          {
            timestampSeconds: 900,
            favourableTrade: true,
            tradeValue: "meaningful",
          },
        ],
      }),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "death_with_favourable_trade",
    );
    expect(result.candidates[0]?.status).toBe("suppressed");
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("no-calls dense teamfight ambiguity", () => {
    const result = detectDeathTimingConcept(
      createContext({
        timeline: createTimeline({
          deaths: [createDeath({ timestampSeconds: 1500, phase: "mid", region: "river" })],
        }),
        deathContexts: [
          {
            timestampSeconds: 1500,
            denseTeamfight: true,
          },
        ],
      }),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "teamfight_positioning_requires_replay",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("does not generate final review wording", () => {
    const result = detectDeathTimingConcept(
      createContext({
        timeline: createTimeline({
          deaths: [createDeath({ timestampSeconds: 1200, phase: "mid", region: "top_lane" })],
        }),
        deathContexts: [
          {
            timestampSeconds: 1200,
            isolated: true,
            sideRegion: true,
            tradeValue: "none",
          },
        ],
      }),
    );

    expect("title" in result.candidates[0]!).toBe(false);
    expect("summary" in result.candidates[0]!).toBe(false);
  });
});
