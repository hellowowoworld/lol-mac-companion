export interface RiotAccountDto {
  puuid: string;
  gameName: string;
  tagLine: string;
}

export type RiotMatchListResponse = string[];

export interface RiotMatchDto {
  metadata: {
    matchId: string;
    participants: string[];
  };
  info: {
    gameCreation: number;
    gameDuration: number;
    gameVersion: string;
    queueId: number;
    participants: RiotParticipantDto[];
    teams: RiotTeamDto[];
  };
}

export interface RiotParticipantDto {
  puuid: string;
  riotIdGameName?: string;
  riotIdTagline?: string;
  championName: string;
  teamId: number;
  win: boolean;
  teamPosition?: string;
  kills: number;
  deaths: number;
  assists: number;
  totalMinionsKilled: number;
  neutralMinionsKilled: number;
  goldEarned: number;
  totalDamageDealtToChampions: number;
  visionScore: number;
  wardsPlaced: number;
  detectorWardsPlaced?: number;
  summoner1Id: number;
  summoner2Id: number;
  item0: number;
  item1: number;
  item2: number;
  item3: number;
  item4: number;
  item5: number;
  item6: number;
  perks?: unknown;
}

export interface RiotTeamDto {
  teamId: number;
  win: boolean;
  objectives?: unknown;
}

export interface RiotTimelineDto {
  metadata: {
    matchId: string;
    participants: string[];
  };
  info: {
    frameInterval: number;
    frames: unknown[];
  };
}
