export type TeamSide = "blue" | "red";

export type TeamResult = "win" | "loss";

export type LaneRole =
  | "top"
  | "jungle"
  | "mid"
  | "adc"
  | "support"
  | "unknown";

export type QueueType =
  | "ranked_solo"
  | "ranked_flex"
  | "normal"
  | "aram"
  | "other";

export interface MatchParticipant {
  puuid?: string;
  riotId?: string;
  championName: string;
  role: LaneRole;
  teamSide: TeamSide;
  result: TeamResult;
  kills: number;
  deaths: number;
  assists: number;
  killParticipation?: number;
  cs?: number;
  csPerMinute?: number;
  goldEarned?: number;
  damageToChampions?: number;
  damageShare?: number;
  visionScore?: number;
  controlWardsPlaced?: number;
  summonerSpells?: string[];
  items?: string[];
}

export interface HeadToHeadSnapshot {
  role: LaneRole;
  playerChampion: string;
  opponentChampion?: string;
  playerParticipant: MatchParticipant;
  opponentParticipant?: MatchParticipant;
  csDifferenceAt10?: number;
  goldDifferenceAt10?: number;
  xpDifferenceAt10?: number;
  soloKillsFor?: number;
  soloKillsAgainst?: number;
  notes?: string[];
}

export interface ObjectiveSnapshot {
  dragonsFor: number;
  dragonsAgainst: number;
  heraldsFor: number;
  heraldsAgainst: number;
  baronsFor: number;
  baronsAgainst: number;
  towersFor?: number;
  towersAgainst?: number;
  objectiveNotes?: string[];
}

export interface ImportedMatchSummary {
  matchId: string;
  gameCreation?: string;
  gameDurationSeconds: number;
  patch?: string;
  queueType: QueueType;
  playerPuuid?: string;
  player: MatchParticipant;
  laneOpponent?: MatchParticipant;
  participants: MatchParticipant[];
  teamObjectiveSnapshot?: ObjectiveSnapshot;
  headToHead?: HeadToHeadSnapshot;
}

export interface PlayerBenchmarkSnapshot {
  sampleSize: number;
  scope:
    | "last_10"
    | "last_20"
    | "champion_specific"
    | "role_specific"
    | "rank_benchmark";
  championName?: string;
  role?: LaneRole;
  averageDeaths?: number;
  averageCsAt10?: number;
  averageCsAt15?: number;
  averageCsPerMinute?: number;
  averageGoldAt10?: number;
  averageGoldAt15?: number;
  averageXpAt10?: number;
  averageXpAt15?: number;
  averageLevelAt10?: number;
  averageLevelAt15?: number;
  averageKillParticipation?: number;
  averageDamageShare?: number;
  averageVisionScore?: number;
  averageGoldEarned?: number;
  notes?: string[];
}
