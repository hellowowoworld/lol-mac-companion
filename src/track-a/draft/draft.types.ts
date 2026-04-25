export interface ChampionPoolEntry {
  id: number;
  championName: string;
  role: string;
  rating: number;
}

export interface PlayerRoles {
  primaryRole: string;
  secondaryRole: string;
}

export interface MatchupContext {
  laneMatchups: string;
  teamComp: string;
  threats: string;
  synergies: string;
}
