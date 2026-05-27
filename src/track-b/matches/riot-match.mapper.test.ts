import { describe, expect, it } from "vitest";

import type {
  RiotMatchDto,
  RiotParticipantDto,
  RiotTimelineDto,
  RiotTimelineEventDto,
  RiotTimelineFrameDto,
} from "../../core/providers/riot/riot-api.types";
import {
  mapRiotMatchToImportedMatchSummary,
  mapRiotTimelineToTimelineAnalysisSummary,
} from "./riot-match.mapper";

const playerPuuid = "player-puuid";

function createRiotParticipant(
  overrides: Partial<RiotParticipantDto> = {},
): RiotParticipantDto {
  return {
    puuid: "participant-puuid",
    riotIdGameName: "Player",
    riotIdTagline: "NA1",
    championName: "Ahri",
    teamId: 100,
    win: false,
    teamPosition: "MIDDLE",
    kills: 5,
    deaths: 4,
    assists: 2,
    totalMinionsKilled: 140,
    neutralMinionsKilled: 10,
    goldEarned: 11000,
    totalDamageDealtToChampions: 30000,
    visionScore: 22,
    wardsPlaced: 8,
    detectorWardsPlaced: 2,
    summoner1Id: 4,
    summoner2Id: 14,
    item0: 1056,
    item1: 3020,
    item2: 6655,
    item3: 0,
    item4: 0,
    item5: 0,
    item6: 3340,
    ...overrides,
  };
}

function createRiotMatch(
  overrides: Partial<RiotMatchDto["info"]> = {},
): RiotMatchDto {
  const player = createRiotParticipant({
    puuid: playerPuuid,
    riotIdGameName: "Test",
    riotIdTagline: "NA1",
    championName: "Ahri",
    teamId: 100,
    win: false,
    teamPosition: "MIDDLE",
    kills: 5,
    assists: 2,
    totalDamageDealtToChampions: 30000,
  });
  const blueAlly = createRiotParticipant({
    puuid: "blue-ally",
    championName: "Sejuani",
    teamId: 100,
    win: false,
    teamPosition: "JUNGLE",
    kills: 5,
    assists: 0,
    totalDamageDealtToChampions: 10000,
  });
  const laneOpponent = createRiotParticipant({
    puuid: "red-mid",
    championName: "Syndra",
    teamId: 200,
    win: true,
    teamPosition: "MIDDLE",
    kills: 3,
    assists: 4,
    totalDamageDealtToChampions: 20000,
  });

  return {
    metadata: {
      matchId: "NA1_123",
      participants: [playerPuuid, "blue-ally", "red-mid"],
    },
    info: {
      gameCreation: Date.parse("2026-05-27T10:00:00.000Z"),
      gameDuration: 1800,
      gameVersion: "16.10.1",
      queueId: 420,
      participants: [player, blueAlly, laneOpponent],
      teams: [
        { teamId: 100, win: false },
        { teamId: 200, win: true },
      ],
      ...overrides,
    },
  };
}

function createTimelineEvent(
  overrides: Partial<RiotTimelineEventDto>,
): RiotTimelineEventDto {
  return {
    type: "CHAMPION_KILL",
    timestamp: 100_000,
    ...overrides,
  };
}

function createTimelineFrame(
  overrides: Partial<RiotTimelineFrameDto> = {},
): RiotTimelineFrameDto {
  return {
    timestamp: 0,
    events: [],
    participantFrames: {},
    ...overrides,
  };
}

function createTimeline(frames: RiotTimelineFrameDto[]): RiotTimelineDto {
  return {
    metadata: {
      matchId: "NA1_123",
      participants: [playerPuuid],
    },
    info: {
      frameInterval: 60_000,
      frames,
    },
  };
}

describe("mapRiotMatchToImportedMatchSummary", () => {
  it("throws a clear error when player PUUID is missing", () => {
    expect(() =>
      mapRiotMatchToImportedMatchSummary(createRiotMatch(), "missing-puuid"),
    ).toThrow(
      "Cannot map Riot match NA1_123: player PUUID was not found.",
    );
  });

  it("maps teamId and win boolean to team side and result", () => {
    const summary = mapRiotMatchToImportedMatchSummary(
      createRiotMatch(),
      playerPuuid,
    );

    expect(summary.player.teamSide).toBe("blue");
    expect(summary.player.result).toBe("loss");
    expect(summary.laneOpponent?.teamSide).toBe("red");
    expect(summary.laneOpponent?.result).toBe("win");
  });

  it.each([
    ["TOP", "top"],
    ["JUNGLE", "jungle"],
    ["MIDDLE", "mid"],
    ["BOTTOM", "adc"],
    ["UTILITY", "support"],
  ] as const)("maps teamPosition %s to %s", (teamPosition, expectedRole) => {
    const summary = mapRiotMatchToImportedMatchSummary(
      createRiotMatch({
        participants: [
          createRiotParticipant({
            puuid: playerPuuid,
            teamId: 100,
            teamPosition,
          }),
        ],
      }),
      playerPuuid,
    );

    expect(summary.player.role).toBe(expectedRole);
  });

  it.each([
    [420, "ranked_solo"],
    [440, "ranked_flex"],
    [450, "aram"],
    [1700, "other"],
  ] as const)("maps queueId %s to %s", (queueId, expectedQueueType) => {
    const summary = mapRiotMatchToImportedMatchSummary(
      createRiotMatch({ queueId }),
      playerPuuid,
    );

    expect(summary.queueType).toBe(expectedQueueType);
  });

  it("computes CS, CS per minute, kill participation, and damage share", () => {
    const summary = mapRiotMatchToImportedMatchSummary(
      createRiotMatch(),
      playerPuuid,
    );

    expect(summary.player.cs).toBe(150);
    expect(summary.player.csPerMinute).toBe(5);
    expect(summary.player.killParticipation).toBe(0.7);
    expect(summary.player.damageShare).toBe(0.75);
  });

  it("identifies laneOpponent and creates headToHead when same role exists on opposite team", () => {
    const summary = mapRiotMatchToImportedMatchSummary(
      createRiotMatch(),
      playerPuuid,
    );

    expect(summary.laneOpponent?.championName).toBe("Syndra");
    expect(summary.headToHead).toMatchObject({
      role: "mid",
      playerChampion: "Ahri",
      opponentChampion: "Syndra",
    });
  });
});

describe("mapRiotTimelineToTimelineAnalysisSummary", () => {
  it("maps CHAMPION_KILL events to TimelineDeathEvent", () => {
    const summary = mapRiotTimelineToTimelineAnalysisSummary(
      createTimeline([
        createTimelineFrame({
          events: [
            createTimelineEvent({
              type: "CHAMPION_KILL",
              timestamp: 100_000,
              victimId: 1,
              killerId: 2,
              assistingParticipantIds: [3],
              position: { x: 7_000, y: 7_000 },
            }),
          ],
        }),
      ]),
      "NA1_123",
      1,
    );

    expect(summary.allDeathEvents).toHaveLength(1);
    expect(summary.allDeathEvents[0]).toMatchObject({
      timestampSeconds: 100,
      phase: "early",
      victimParticipantId: 1,
      killerParticipantId: 2,
      assistingParticipantIds: [3],
    });
    expect(summary.playerTimeline.deaths).toHaveLength(1);
  });

  it("maps supported ELITE_MONSTER_KILL events to TimelineObjectiveEvent", () => {
    const summary = mapRiotTimelineToTimelineAnalysisSummary(
      createTimeline([
        createTimelineFrame({
          events: [
            createTimelineEvent({
              type: "ELITE_MONSTER_KILL",
              timestamp: 600_000,
              monsterType: "DRAGON",
              killerTeamId: 100,
              killerId: 1,
            }),
            createTimelineEvent({
              type: "ELITE_MONSTER_KILL",
              timestamp: 700_000,
              monsterType: "RIFTHERALD",
              killerTeamId: 100,
              killerId: 1,
            }),
            createTimelineEvent({
              type: "ELITE_MONSTER_KILL",
              timestamp: 800_000,
              monsterType: "BARON_NASHOR",
              killerTeamId: 200,
              killerId: 6,
            }),
            createTimelineEvent({
              type: "ELITE_MONSTER_KILL",
              timestamp: 900_000,
              monsterType: "DRAGON",
              monsterSubType: "ELDER_DRAGON",
              killerTeamId: 200,
              killerId: 6,
            }),
          ],
        }),
      ]),
      "NA1_123",
      1,
    );

    expect(summary.allObjectiveEvents.map((event) => event.objectiveType)).toEqual([
      "dragon",
      "herald",
      "baron",
      "elder",
    ]);
    expect(summary.allObjectiveEvents[0]).toMatchObject({
      timestampSeconds: 600,
      teamSide: "blue",
      participantIdsInvolved: [1],
      region: "dragon_pit",
    });
  });

  it("enriches player death with nearby objective context within 90 seconds after death", () => {
    const summary = mapRiotTimelineToTimelineAnalysisSummary(
      createTimeline([
        createTimelineFrame({
          events: [
            createTimelineEvent({
              type: "CHAMPION_KILL",
              timestamp: 100_000,
              victimId: 1,
              killerId: 7,
            }),
            createTimelineEvent({
              type: "ELITE_MONSTER_KILL",
              timestamp: 160_000,
              monsterType: "DRAGON",
              killerTeamId: 200,
              killerId: 7,
            }),
          ],
        }),
      ]),
      "NA1_123",
      1,
    );

    expect(summary.playerTimeline.deaths[0]).toMatchObject({
      nearbyObjectiveType: "dragon",
      secondsBeforeObjective: 60,
    });
  });

  it("does not enrich death when objective is outside 90 seconds", () => {
    const summary = mapRiotTimelineToTimelineAnalysisSummary(
      createTimeline([
        createTimelineFrame({
          events: [
            createTimelineEvent({
              type: "CHAMPION_KILL",
              timestamp: 100_000,
              victimId: 1,
            }),
            createTimelineEvent({
              type: "ELITE_MONSTER_KILL",
              timestamp: 191_000,
              monsterType: "BARON_NASHOR",
              killerTeamId: 200,
            }),
          ],
        }),
      ]),
      "NA1_123",
      1,
    );

    expect(summary.playerTimeline.deaths[0]?.nearbyObjectiveType).toBeUndefined();
    expect(summary.playerTimeline.deaths[0]?.secondsBeforeObjective).toBeUndefined();
  });

  it("maps frameAt10, frameAt15, and frameAt20 when participantFrames exist", () => {
    const summary = mapRiotTimelineToTimelineAnalysisSummary(
      createTimeline([
        createTimelineFrame({
          timestamp: 600_000,
          participantFrames: {
            "1": {
              totalGold: 3_500,
              currentGold: 400,
              xp: 4_000,
              level: 8,
              minionsKilled: 75,
              jungleMinionsKilled: 4,
              position: { x: 7_000, y: 7_000 },
            },
          },
        }),
        createTimelineFrame({
          timestamp: 900_000,
          participantFrames: {
            "1": {
              totalGold: 5_200,
              xp: 6_200,
              level: 10,
              minionsKilled: 115,
              jungleMinionsKilled: 8,
            },
          },
        }),
        createTimelineFrame({
          timestamp: 1_200_000,
          participantFrames: {
            "1": {
              totalGold: 7_100,
              xp: 8_500,
              level: 12,
              minionsKilled: 155,
              jungleMinionsKilled: 12,
            },
          },
        }),
      ]),
      "NA1_123",
      1,
    );

    expect(summary.playerTimeline.frameAt10).toMatchObject({
      timestampSeconds: 600,
      participantId: 1,
      totalGold: 3500,
      currentGold: 400,
      xp: 4000,
      level: 8,
      minionsKilled: 75,
      jungleMinionsKilled: 4,
    });
    expect(summary.playerTimeline.frameAt15?.timestampSeconds).toBe(900);
    expect(summary.playerTimeline.frameAt20?.timestampSeconds).toBe(1200);
  });

  it("includes dataLimitations", () => {
    const summary = mapRiotTimelineToTimelineAnalysisSummary(
      createTimeline([]),
      "NA1_123",
      1,
    );

    expect(summary.dataLimitations).toEqual(
      expect.arrayContaining([
        "Region inference is approximate.",
        "Missing timeline frames/events may reduce confidence.",
      ]),
    );
  });

  it("does not throw when participantFrames are missing", () => {
    expect(() =>
      mapRiotTimelineToTimelineAnalysisSummary(
        createTimeline([createTimelineFrame({ participantFrames: undefined })]),
        "NA1_123",
        1,
      ),
    ).not.toThrow();
  });

  it("ignores unknown or unsupported objective monster types", () => {
    const summary = mapRiotTimelineToTimelineAnalysisSummary(
      createTimeline([
        createTimelineFrame({
          events: [
            createTimelineEvent({
              type: "ELITE_MONSTER_KILL",
              timestamp: 600_000,
              monsterType: "VILEMAW",
              killerTeamId: 100,
              killerId: 1,
            }),
          ],
        }),
      ]),
      "NA1_123",
      1,
    );

    expect(summary.allObjectiveEvents).toEqual([]);
  });
});
