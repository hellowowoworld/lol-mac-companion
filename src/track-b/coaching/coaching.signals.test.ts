import { describe, expect, it } from "vitest";

import {
  collectInitialMatchSignals,
  detectDeathCountSignal,
  detectPreObjectiveDeathSignal,
  detectTimelineEconomyCheckpointSignal,
} from "./coaching.signals";
import type {
  ImportedMatchSummary,
  LaneRole,
  MatchParticipant,
  PlayerBenchmarkSnapshot,
} from "./match-analysis.types";
import type {
  TimelineAnalysisSummary,
  TimelineDeathEvent,
  TimelineFrameSnapshot,
} from "./timeline-analysis.types";

type MatchOverrides = Omit<
  Partial<ImportedMatchSummary>,
  "player" | "participants"
> & {
  player?: Partial<MatchParticipant>;
  participants?: MatchParticipant[];
};

function createParticipant(
  overrides: Partial<MatchParticipant> = {},
): MatchParticipant {
  return {
    championName: "Ahri",
    role: "mid",
    teamSide: "blue",
    result: "loss",
    kills: 2,
    deaths: 3,
    assists: 4,
    killParticipation: 0.6,
    ...overrides,
  };
}

function createMatch(overrides: MatchOverrides = {}): ImportedMatchSummary {
  const {
    player: playerOverride,
    participants: participantsOverride,
    ...matchOverrides
  } = overrides;
  const player = createParticipant(playerOverride);
  const participants =
    participantsOverride ??
    [
      player,
      createParticipant({ championName: "Sejuani", role: "jungle", kills: 0 }),
      createParticipant({ championName: "Jinx", role: "adc", kills: 0 }),
      createParticipant({ championName: "Lulu", role: "support", kills: 0 }),
      createParticipant({ championName: "Gwen", role: "top", kills: 0 }),
      createParticipant({
        championName: "Syndra",
        role: "mid",
        teamSide: "red",
        result: "win",
        kills: 0,
      }),
    ];

  return {
    matchId: "NA1_123",
    gameDurationSeconds: 1800,
    queueType: "ranked_solo",
    player,
    participants,
    ...matchOverrides,
  };
}

function createDeathEvent(
  overrides: Partial<TimelineDeathEvent> = {},
): TimelineDeathEvent {
  return {
    timestampSeconds: 1200,
    phase: "mid",
    victimParticipantId: 1,
    secondsBeforeObjective: 30,
    nearbyObjectiveType: "dragon",
    ...overrides,
  };
}

function createFrame(
  minute: 10 | 15,
  overrides: Partial<TimelineFrameSnapshot> = {},
): TimelineFrameSnapshot {
  return {
    timestampSeconds: minute * 60,
    participantId: 1,
    ...overrides,
  };
}

function createTimeline(
  overrides: Partial<TimelineAnalysisSummary> = {},
): TimelineAnalysisSummary {
  const playerTimeline = {
    participantId: 1,
    deaths: [],
    objectiveEvents: [],
    ...overrides.playerTimeline,
  };

  return {
    matchId: "NA1_123",
    playerParticipantId: 1,
    playerTimeline,
    allDeathEvents: playerTimeline.deaths,
    allObjectiveEvents: playerTimeline.objectiveEvents,
    ...overrides,
  };
}

function createBenchmark(
  overrides: Partial<PlayerBenchmarkSnapshot> = {},
): PlayerBenchmarkSnapshot {
  return {
    sampleSize: 5,
    scope: "last_10",
    ...overrides,
  };
}

describe("detectDeathCountSignal", () => {
  it("returns null for low deaths without benchmark", () => {
    const signal = detectDeathCountSignal(
      createMatch({ player: { deaths: 3 } }),
    );

    expect(signal).toBeNull();
  });

  it("returns a low-confidence fallback signal for high deaths without benchmark", () => {
    const signal = detectDeathCountSignal(
      createMatch({ player: { deaths: 8 } }),
    );

    expect(signal).toMatchObject({
      category: "deaths_caught",
      confidence: "low",
      severity: "moderate",
    });
  });

  it("returns a medium-confidence benchmark signal when deaths exceed averageDeaths enough", () => {
    const signal = detectDeathCountSignal(
      createMatch({ player: { deaths: 8 } }),
      createBenchmark({ averageDeaths: 4 }),
    );

    expect(signal).toMatchObject({
      category: "deaths_caught",
      confidence: "medium",
      severity: "major",
    });
    expect(signal?.evidence.some((item) => item.source === "benchmark")).toBe(
      true,
    );
  });
});

describe("detectPreObjectiveDeathSignal", () => {
  it("returns null when no qualifying deaths exist", () => {
    const signal = detectPreObjectiveDeathSignal(
      createMatch(),
      createTimeline({
        playerTimeline: {
          participantId: 1,
          deaths: [createDeathEvent({ secondsBeforeObjective: 120 })],
          objectiveEvents: [],
        },
      }),
    );

    expect(signal).toBeNull();
  });

  it("returns an objective setup signal for one death within 90 seconds before objective", () => {
    const signal = detectPreObjectiveDeathSignal(
      createMatch(),
      createTimeline({
        playerTimeline: {
          participantId: 1,
          deaths: [createDeathEvent({ secondsBeforeObjective: 60 })],
          objectiveEvents: [],
        },
      }),
    );

    expect(signal).toMatchObject({
      category: "objective_setup",
      severity: "minor",
      confidence: "medium",
    });
    expect(signal?.evidence[0]?.source).toBe("timeline");
  });

  it("uses moderate severity for one death within 45 seconds of an objective", () => {
    const signal = detectPreObjectiveDeathSignal(
      createMatch(),
      createTimeline({
        playerTimeline: {
          participantId: 1,
          deaths: [createDeathEvent({ secondsBeforeObjective: 45 })],
          objectiveEvents: [],
        },
      }),
    );

    expect(signal?.severity).toBe("moderate");
    expect(signal?.dataLimitations).toContain(
      "It does not prove the death caused the objective outcome.",
    );
  });

  it("uses major severity for two or more qualifying deaths", () => {
    const signal = detectPreObjectiveDeathSignal(
      createMatch(),
      createTimeline({
        playerTimeline: {
          participantId: 1,
          deaths: [
            createDeathEvent({ timestampSeconds: 900, secondsBeforeObjective: 80 }),
            createDeathEvent({ timestampSeconds: 1500, secondsBeforeObjective: 20 }),
          ],
          objectiveEvents: [],
        },
      }),
    );

    expect(signal?.severity).toBe("major");
    expect(signal?.evidence.every((item) => item.source === "timeline")).toBe(
      true,
    );
  });
});

describe("detectTimelineEconomyCheckpointSignal", () => {
  it("returns null when no frames exist", () => {
    const signal = detectTimelineEconomyCheckpointSignal(
      createMatch(),
      createTimeline(),
    );

    expect(signal).toBeNull();
  });

  it("uses fallback thresholds when no checkpoint benchmark exists", () => {
    const signal = detectTimelineEconomyCheckpointSignal(
      createMatch({ player: { role: "mid" } }),
      createTimeline({
        playerTimeline: {
          participantId: 1,
          deaths: [],
          objectiveEvents: [],
          frameAt10: createFrame(10, { minionsKilled: 40 }),
          frameAt15: createFrame(15, { minionsKilled: 70 }),
        },
      }),
    );

    expect(signal).toMatchObject({
      category: "farming_gold",
      severity: "moderate",
    });
    expect(signal?.summary).toContain("fallback threshold");
    expect(signal?.evidence.every((item) => item.source === "timeline")).toBe(
      true,
    );
  });

  it("uses personal checkpoint benchmarks when provided", () => {
    const signal = detectTimelineEconomyCheckpointSignal(
      createMatch({ player: { role: "mid" } }),
      createTimeline({
        playerTimeline: {
          participantId: 1,
          deaths: [],
          objectiveEvents: [],
          frameAt10: createFrame(10, {
            minionsKilled: 60,
            totalGold: 3000,
            xp: 4000,
            level: 8,
          }),
        },
      }),
      createBenchmark({
        scope: "champion_specific",
        sampleSize: 8,
        averageCsAt10: 80,
        averageGoldAt10: 3700,
        averageXpAt10: 4600,
        averageLevelAt10: 9,
      }),
    );

    expect(signal).toMatchObject({
      category: "farming_gold",
      confidence: "high",
      severity: "moderate",
    });
    expect(signal?.evidence.every((item) => item.source === "benchmark")).toBe(
      true,
    );
    expect(signal?.evidence[0]?.detail).toContain("current CS was 60");
    expect(signal?.evidence[0]?.detail).toContain(
      "local checkpoint benchmark average was 80",
    );
    expect(signal?.evidence[0]?.detail).toContain("delta was 20");
    expect(signal?.evidence[0]?.detail).toContain(
      "Benchmark scope: champion_specific; sample size: 8.",
    );
  });

  it("does not treat missing values as zero", () => {
    const signal = detectTimelineEconomyCheckpointSignal(
      createMatch({ player: { role: "mid" } }),
      createTimeline({
        playerTimeline: {
          participantId: 1,
          deaths: [],
          objectiveEvents: [],
          frameAt10: createFrame(10, { totalGold: 3000 }),
        },
      }),
      createBenchmark({ averageCsAt10: 80 }),
    );

    expect(signal).toBeNull();
  });
});

describe("collectInitialMatchSignals", () => {
  it("includes timeline signals only when timeline is provided", () => {
    const match = createMatch({ player: { deaths: 3, role: "mid" } });
    const timeline = createTimeline({
      playerTimeline: {
        participantId: 1,
        deaths: [createDeathEvent({ secondsBeforeObjective: 30 })],
        objectiveEvents: [],
        frameAt10: createFrame(10, { minionsKilled: 40 }),
        frameAt15: createFrame(15, { minionsKilled: 70 }),
      },
    });

    expect(collectInitialMatchSignals(match)).toEqual([]);

    const signals = collectInitialMatchSignals(match, undefined, timeline);

    expect(signals.map((signal) => signal.category)).toEqual(
      expect.arrayContaining(["objective_setup", "farming_gold"]),
    );
  });

  it("sorts major severity before moderate before minor", () => {
    const match = createMatch({
      player: { deaths: 10, role: "mid" },
    });
    const timeline = createTimeline({
      playerTimeline: {
        participantId: 1,
        deaths: [createDeathEvent({ secondsBeforeObjective: 30 })],
        objectiveEvents: [],
        frameAt10: createFrame(10, { minionsKilled: 40 }),
      },
    });

    const signals = collectInitialMatchSignals(match, undefined, timeline);

    expect(signals.map((signal) => signal.severity)).toEqual([
      "major",
      "moderate",
      "minor",
    ]);
  });
});
