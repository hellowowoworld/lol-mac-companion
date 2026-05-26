import type {
  RiotMatchDto,
  RiotParticipantDto,
  RiotTeamDto,
  RiotTimelineEventDto,
  RiotTimelineFrameDto,
  RiotTimelinePositionDto,
  RiotTimelineDto,
} from "../../core/providers/riot/riot-api.types";
import type {
  HeadToHeadSnapshot,
  ImportedMatchSummary,
  LaneRole,
  MatchParticipant,
  ObjectiveSnapshot,
  QueueType,
  TeamResult,
  TeamSide,
} from "../coaching/match-analysis.types";
import type {
  MajorObjectiveType,
  MapRegion,
  TimelineAnalysisSummary,
  TimelineDeathEvent,
  TimelineFrameSnapshot,
  TimelineObjectiveEvent,
  TimelinePhase,
} from "../coaching/timeline-analysis.types";

function mapTeamSide(teamId: number): TeamSide {
  if (teamId === 100) {
    return "blue";
  }

  if (teamId === 200) {
    return "red";
  }

  throw new Error(`Unsupported Riot teamId: ${teamId}`);
}

function mapTeamResult(win: boolean): TeamResult {
  return win ? "win" : "loss";
}

function mapLaneRole(teamPosition?: string): LaneRole {
  switch (teamPosition) {
    case "TOP":
      return "top";
    case "JUNGLE":
      return "jungle";
    case "MIDDLE":
      return "mid";
    case "BOTTOM":
      return "adc";
    case "UTILITY":
      return "support";
    default:
      return "unknown";
  }
}

function mapQueueType(queueId: number): QueueType {
  switch (queueId) {
    case 420:
      return "ranked_solo";
    case 440:
      return "ranked_flex";
    case 450:
      return "aram";
    default:
      return "other";
  }
}

function getRiotId(participant: RiotParticipantDto): string | undefined {
  if (!participant.riotIdGameName || !participant.riotIdTagline) {
    return undefined;
  }

  return `${participant.riotIdGameName}#${participant.riotIdTagline}`;
}

function getParticipantCs(participant: RiotParticipantDto): number {
  return participant.totalMinionsKilled + participant.neutralMinionsKilled;
}

function getCsPerMinute(cs: number, gameDurationSeconds: number): number | undefined {
  if (gameDurationSeconds <= 0) {
    return undefined;
  }

  return cs / (gameDurationSeconds / 60);
}

function getTeamKills(
  participants: RiotParticipantDto[],
  teamId: number,
): number {
  return participants
    .filter((participant) => participant.teamId === teamId)
    .reduce((totalKills, participant) => totalKills + participant.kills, 0);
}

function getTeamDamageToChampions(
  participants: RiotParticipantDto[],
  teamId: number,
): number {
  return participants
    .filter((participant) => participant.teamId === teamId)
    .reduce(
      (totalDamage, participant) =>
        totalDamage + participant.totalDamageDealtToChampions,
      0,
    );
}

function mapSummonerSpells(participant: RiotParticipantDto): string[] {
  return [participant.summoner1Id, participant.summoner2Id].map(String);
}

function mapItems(participant: RiotParticipantDto): string[] {
  return [
    participant.item0,
    participant.item1,
    participant.item2,
    participant.item3,
    participant.item4,
    participant.item5,
    participant.item6,
  ]
    .filter((itemId) => itemId > 0)
    .map(String);
}

function mapParticipant(
  participant: RiotParticipantDto,
  allParticipants: RiotParticipantDto[],
  gameDurationSeconds: number,
): MatchParticipant {
  const teamKills = getTeamKills(allParticipants, participant.teamId);
  const teamDamageToChampions = getTeamDamageToChampions(
    allParticipants,
    participant.teamId,
  );
  const cs = getParticipantCs(participant);

  return {
    puuid: participant.puuid,
    riotId: getRiotId(participant),
    championName: participant.championName,
    role: mapLaneRole(participant.teamPosition),
    teamSide: mapTeamSide(participant.teamId),
    result: mapTeamResult(participant.win),
    kills: participant.kills,
    deaths: participant.deaths,
    assists: participant.assists,
    killParticipation:
      teamKills > 0 ? (participant.kills + participant.assists) / teamKills : undefined,
    cs,
    csPerMinute: getCsPerMinute(cs, gameDurationSeconds),
    goldEarned: participant.goldEarned,
    damageToChampions: participant.totalDamageDealtToChampions,
    damageShare:
      teamDamageToChampions > 0
        ? participant.totalDamageDealtToChampions / teamDamageToChampions
        : undefined,
    visionScore: participant.visionScore,
    controlWardsPlaced: participant.detectorWardsPlaced,
    summonerSpells: mapSummonerSpells(participant),
    items: mapItems(participant),
  };
}

function getObjectiveKills(
  team: RiotTeamDto,
  objectiveName: string,
): number | undefined {
  if (!team.objectives || typeof team.objectives !== "object") {
    return undefined;
  }

  const objectives = team.objectives as Record<string, unknown>;
  const objective = objectives[objectiveName];
  if (!objective || typeof objective !== "object") {
    return undefined;
  }

  const kills = (objective as { kills?: unknown }).kills;
  return typeof kills === "number" ? kills : undefined;
}

function mapObjectiveSnapshot(
  teams: RiotTeamDto[],
  playerTeamId: number,
): ObjectiveSnapshot | undefined {
  const playerTeam = teams.find((team) => team.teamId === playerTeamId);
  const opponentTeam = teams.find((team) => team.teamId !== playerTeamId);

  if (!playerTeam || !opponentTeam) {
    return undefined;
  }

  const dragonsFor = getObjectiveKills(playerTeam, "dragon");
  const dragonsAgainst = getObjectiveKills(opponentTeam, "dragon");
  const heraldsFor = getObjectiveKills(playerTeam, "riftHerald");
  const heraldsAgainst = getObjectiveKills(opponentTeam, "riftHerald");
  const baronsFor = getObjectiveKills(playerTeam, "baron");
  const baronsAgainst = getObjectiveKills(opponentTeam, "baron");

  if (
    dragonsFor === undefined ||
    dragonsAgainst === undefined ||
    heraldsFor === undefined ||
    heraldsAgainst === undefined ||
    baronsFor === undefined ||
    baronsAgainst === undefined
  ) {
    return undefined;
  }

  return {
    dragonsFor,
    dragonsAgainst,
    heraldsFor,
    heraldsAgainst,
    baronsFor,
    baronsAgainst,
    towersFor: getObjectiveKills(playerTeam, "tower"),
    towersAgainst: getObjectiveKills(opponentTeam, "tower"),
  };
}

function buildHeadToHeadSnapshot(
  player: MatchParticipant,
  laneOpponent: MatchParticipant | undefined,
): HeadToHeadSnapshot | undefined {
  if (!laneOpponent) {
    return undefined;
  }

  return {
    role: player.role,
    playerChampion: player.championName,
    opponentChampion: laneOpponent.championName,
    playerParticipant: player,
    opponentParticipant: laneOpponent,
  };
}

function getTimelineTimestampSeconds(timestampMilliseconds: number): number {
  return Math.floor(timestampMilliseconds / 1000);
}

function mapTimelinePhase(timestampSeconds: number): TimelinePhase {
  if (timestampSeconds < 900) {
    return "early";
  }

  if (timestampSeconds < 1800) {
    return "mid";
  }

  return "late";
}

function mapOptionalTeamSide(teamId?: number): TeamSide | undefined {
  if (teamId === 100) {
    return "blue";
  }

  if (teamId === 200) {
    return "red";
  }

  return undefined;
}

function mapRegionFromPosition(
  position: RiotTimelinePositionDto | undefined,
): MapRegion {
  if (!position) {
    return "unknown";
  }

  const { x, y } = position;
  if ((x < 2500 && y < 2500) || (x > 12500 && y > 12500)) {
    return "base";
  }

  if (x >= 9000 && x <= 10500 && y >= 3500 && y <= 5200) {
    return "dragon_pit";
  }

  if (x >= 4300 && x <= 6200 && y >= 9300 && y <= 11200) {
    return "baron_pit";
  }

  if (y > x + 3500) {
    return "top_lane";
  }

  if (x > y + 3500) {
    return "bot_lane";
  }

  if (Math.abs(x - y) <= 1800) {
    return "mid_lane";
  }

  return "unknown";
}

function mapObjectiveRegion(objectiveType: MajorObjectiveType): MapRegion {
  if (objectiveType === "dragon" || objectiveType === "elder") {
    return "dragon_pit";
  }

  if (objectiveType === "baron" || objectiveType === "herald") {
    return "baron_pit";
  }

  return "unknown";
}

function mapRiotObjectiveType(
  event: RiotTimelineEventDto,
): MajorObjectiveType | null {
  const monsterType = event.monsterType?.toUpperCase();
  const monsterSubType = event.monsterSubType?.toUpperCase();

  if (monsterType === "DRAGON") {
    return monsterSubType?.includes("ELDER") ? "elder" : "dragon";
  }

  if (monsterType === "RIFTHERALD" || monsterType === "RIFT_HERALD") {
    return "herald";
  }

  if (monsterType === "BARON_NASHOR" || monsterType === "BARON") {
    return "baron";
  }

  return null;
}

function getPositiveParticipantIds(
  participantIds: Array<number | undefined>,
): number[] {
  return participantIds.filter(
    (participantId): participantId is number =>
      typeof participantId === "number" && participantId > 0,
  );
}

function getParticipantsInvolved(event: RiotTimelineEventDto): number[] | undefined {
  const participantIds = Array.from(
    new Set(
      getPositiveParticipantIds([
        event.killerId,
        ...(event.assistingParticipantIds ?? []),
      ]),
    ),
  );

  return participantIds.length > 0 ? participantIds : undefined;
}

function getTimelineEvents(
  timelineDto: RiotTimelineDto,
): RiotTimelineEventDto[] {
  return timelineDto.info.frames.flatMap((frame) => frame.events ?? []);
}

function mapChampionKillEvent(
  event: RiotTimelineEventDto,
): TimelineDeathEvent | null {
  if (event.type !== "CHAMPION_KILL" || event.victimId === undefined) {
    return null;
  }

  const timestampSeconds = getTimelineTimestampSeconds(event.timestamp);

  return {
    timestampSeconds,
    phase: mapTimelinePhase(timestampSeconds),
    victimParticipantId: event.victimId,
    killerParticipantId:
      event.killerId !== undefined && event.killerId > 0
        ? event.killerId
        : undefined,
    assistingParticipantIds: event.assistingParticipantIds,
    region: mapRegionFromPosition(event.position),
  };
}

function mapEliteMonsterKillEvent(
  event: RiotTimelineEventDto,
): TimelineObjectiveEvent | null {
  if (event.type !== "ELITE_MONSTER_KILL") {
    return null;
  }

  const objectiveType = mapRiotObjectiveType(event);
  if (!objectiveType) {
    return null;
  }

  return {
    timestampSeconds: getTimelineTimestampSeconds(event.timestamp),
    objectiveType,
    teamSide: mapOptionalTeamSide(event.killerTeamId ?? event.teamId),
    participantIdsInvolved: getParticipantsInvolved(event),
    region: mapObjectiveRegion(objectiveType),
  };
}

function attachObjectiveContextToDeaths(
  deaths: TimelineDeathEvent[],
  objectiveEvents: TimelineObjectiveEvent[],
): TimelineDeathEvent[] {
  const sortedObjectiveEvents = [...objectiveEvents].sort(
    (firstObjective, secondObjective) =>
      firstObjective.timestampSeconds - secondObjective.timestampSeconds,
  );

  return deaths.map((death) => {
    const nextObjective = sortedObjectiveEvents.find((objective) => {
      const secondsBeforeObjective =
        objective.timestampSeconds - death.timestampSeconds;
      return secondsBeforeObjective >= 0 && secondsBeforeObjective <= 90;
    });

    if (!nextObjective) {
      return death;
    }

    return {
      ...death,
      nearbyObjectiveType: nextObjective.objectiveType,
      secondsBeforeObjective:
        nextObjective.timestampSeconds - death.timestampSeconds,
    };
  });
}

function getFrameSnapshotAt(
  frames: RiotTimelineFrameDto[],
  playerParticipantId: number,
  targetSeconds: number,
): TimelineFrameSnapshot | undefined {
  const closestFrame = frames.reduce<{
    frame: RiotTimelineFrameDto;
    secondsFromTarget: number;
  } | null>((closest, frame) => {
    const frameSeconds = getTimelineTimestampSeconds(frame.timestamp);
    const secondsFromTarget = Math.abs(frameSeconds - targetSeconds);

    if (!closest || secondsFromTarget < closest.secondsFromTarget) {
      return { frame, secondsFromTarget };
    }

    return closest;
  }, null);

  if (!closestFrame || closestFrame.secondsFromTarget > 60) {
    return undefined;
  }

  const participantFrame =
    closestFrame.frame.participantFrames?.[String(playerParticipantId)];
  if (!participantFrame) {
    return undefined;
  }

  const position = participantFrame.position
    ? {
        x: participantFrame.position.x,
        y: participantFrame.position.y,
        region: mapRegionFromPosition(participantFrame.position),
      }
    : undefined;

  return {
    timestampSeconds: getTimelineTimestampSeconds(closestFrame.frame.timestamp),
    participantId: playerParticipantId,
    totalGold: participantFrame.totalGold,
    currentGold: participantFrame.currentGold,
    xp: participantFrame.xp,
    level: participantFrame.level,
    minionsKilled: participantFrame.minionsKilled,
    jungleMinionsKilled: participantFrame.jungleMinionsKilled,
    position,
  };
}

export function mapRiotMatchToImportedMatchSummary(
  matchDto: RiotMatchDto,
  playerPuuid: string,
): ImportedMatchSummary {
  const playerDto = matchDto.info.participants.find(
    (participant) => participant.puuid === playerPuuid,
  );

  if (!playerDto) {
    throw new Error(
      `Cannot map Riot match ${matchDto.metadata.matchId}: player PUUID was not found.`,
    );
  }

  const gameDurationSeconds = matchDto.info.gameDuration;
  const participants = matchDto.info.participants.map((participant) =>
    mapParticipant(participant, matchDto.info.participants, gameDurationSeconds),
  );
  const player = participants.find(
    (participant) => participant.puuid === playerPuuid,
  );

  if (!player) {
    throw new Error(
      `Cannot map Riot match ${matchDto.metadata.matchId}: mapped player was not found.`,
    );
  }

  const laneOpponent = participants.find(
    (participant) =>
      participant.teamSide !== player.teamSide &&
      participant.role === player.role &&
      participant.role !== "unknown",
  );

  return {
    matchId: matchDto.metadata.matchId,
    gameCreation: new Date(matchDto.info.gameCreation).toISOString(),
    gameDurationSeconds,
    patch: matchDto.info.gameVersion,
    queueType: mapQueueType(matchDto.info.queueId),
    playerPuuid,
    player,
    laneOpponent,
    participants,
    teamObjectiveSnapshot: mapObjectiveSnapshot(
      matchDto.info.teams,
      playerDto.teamId,
    ),
    headToHead: buildHeadToHeadSnapshot(player, laneOpponent),
  };
}

export function mapRiotTimelineToTimelineAnalysisSummary(
  timelineDto: RiotTimelineDto,
  matchId: string,
  playerParticipantId: number,
): TimelineAnalysisSummary {
  const timelineEvents = getTimelineEvents(timelineDto);
  const allDeathEvents = attachObjectiveContextToDeaths(
    timelineEvents
      .map(mapChampionKillEvent)
      .filter((death): death is TimelineDeathEvent => death !== null),
    timelineEvents
      .map(mapEliteMonsterKillEvent)
      .filter(
        (objective): objective is TimelineObjectiveEvent => objective !== null,
      ),
  );
  const allObjectiveEvents = timelineEvents
    .map(mapEliteMonsterKillEvent)
    .filter(
      (objective): objective is TimelineObjectiveEvent => objective !== null,
    );
  const playerDeaths = allDeathEvents.filter(
    (death) => death.victimParticipantId === playerParticipantId,
  );
  const playerObjectiveEvents = allObjectiveEvents.filter((objective) =>
    objective.participantIdsInvolved?.includes(playerParticipantId),
  );
  const frameAt10 = getFrameSnapshotAt(
    timelineDto.info.frames,
    playerParticipantId,
    600,
  );
  const frameAt15 = getFrameSnapshotAt(
    timelineDto.info.frames,
    playerParticipantId,
    900,
  );
  const frameAt20 = getFrameSnapshotAt(
    timelineDto.info.frames,
    playerParticipantId,
    1200,
  );

  return {
    matchId,
    playerParticipantId,
    playerTimeline: {
      participantId: playerParticipantId,
      deaths: playerDeaths,
      objectiveEvents: playerObjectiveEvents,
      frameAt10,
      frameAt15,
      frameAt20,
    },
    allDeathEvents,
    allObjectiveEvents,
    dataLimitations: [
      "Only CHAMPION_KILL and ELITE_MONSTER_KILL timeline events are parsed for now.",
      "Region inference is approximate.",
      "Objective timing does not prove the death caused the objective outcome.",
      "Missing timeline frames/events may reduce confidence.",
      "Tower and inhibitor events are not parsed yet.",
    ],
  };
}
