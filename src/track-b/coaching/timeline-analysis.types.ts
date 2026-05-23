export type TimelinePhase = "early" | "mid" | "late";

export type MapRegion =
  | "top_lane"
  | "mid_lane"
  | "bot_lane"
  | "river"
  | "blue_jungle"
  | "red_jungle"
  | "dragon_pit"
  | "baron_pit"
  | "base"
  | "unknown";

export type MajorObjectiveType =
  | "dragon"
  | "herald"
  | "baron"
  | "elder"
  | "tower"
  | "inhibitor";

export interface TimelineDeathEvent {
  timestampSeconds: number;
  phase: TimelinePhase;
  victimParticipantId: number;
  killerParticipantId?: number;
  assistingParticipantIds?: number[];
  // Region is an app-level map bucket inferred from event or frame position.
  region?: MapRegion;
  // Nearby objective context may be inferred from objective timers and proximity.
  nearbyObjectiveType?: MajorObjectiveType;
  secondsBeforeObjective?: number;
  notes?: string[];
}

export interface TimelineObjectiveEvent {
  timestampSeconds: number;
  objectiveType: MajorObjectiveType;
  teamSide?: "blue" | "red";
  participantIdsInvolved?: number[];
  // Region may be approximate for structures and fights near objective areas.
  region?: MapRegion;
}

export interface TimelineFrameSnapshot {
  timestampSeconds: number;
  participantId: number;
  totalGold?: number;
  currentGold?: number;
  xp?: number;
  level?: number;
  minionsKilled?: number;
  jungleMinionsKilled?: number;
  position?: {
    x: number;
    y: number;
    // Region is derived from normalized map coordinates and may be approximate.
    region?: MapRegion;
  };
}

export interface PlayerTimelineSummary {
  participantId: number;
  deaths: TimelineDeathEvent[];
  objectiveEvents: TimelineObjectiveEvent[];
  frameAt10?: TimelineFrameSnapshot;
  frameAt15?: TimelineFrameSnapshot;
  frameAt20?: TimelineFrameSnapshot;
}

export interface TimelineAnalysisSummary {
  matchId: string;
  playerParticipantId: number;
  playerTimeline: PlayerTimelineSummary;
  allDeathEvents: TimelineDeathEvent[];
  allObjectiveEvents: TimelineObjectiveEvent[];
  dataLimitations?: string[];
}
