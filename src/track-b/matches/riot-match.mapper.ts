import type {
  RiotMatchDto,
  RiotParticipantDto,
  RiotTeamDto,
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
import type { TimelineAnalysisSummary } from "../coaching/timeline-analysis.types";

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
  return {
    matchId,
    playerParticipantId,
    playerTimeline: {
      participantId: playerParticipantId,
      deaths: [],
      objectiveEvents: [],
    },
    allDeathEvents: [],
    allObjectiveEvents: [],
    dataLimitations: [
      `Raw timeline frame parsing is not implemented yet. Received ${timelineDto.info.frames.length} raw frames.`,
      "No death, objective, region, or pre-objective timing events are inferred from unknown timeline frames yet.",
    ],
  };
}
