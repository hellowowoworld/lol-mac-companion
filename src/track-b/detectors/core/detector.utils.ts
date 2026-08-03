import type { TeamSide } from "../../coaching/match-analysis.types";
import type {
  MajorObjectiveType,
  TimelineFrameSnapshot,
  TimelineDeathEvent,
  TimelineObjectiveEvent,
} from "../../coaching/timeline-analysis.types";
import type {
  DetectorCheckpointMinute,
  DetectorContext,
  DetectorDeathContext,
  DetectorEconomyCheckpoint,
  DetectorObjectiveOutcome,
  DetectorObjectiveResultForPlayerTeam,
  DetectorTradeReturnKind,
  DetectorTradeValue,
  DetectorTradeWindow,
} from "./detector.types";

export const MAJOR_OBJECTIVE_TYPES: MajorObjectiveType[] = [
  "dragon",
  "herald",
  "baron",
  "elder",
];

export function isMajorObjectiveType(
  objectiveType: MajorObjectiveType,
): boolean {
  return MAJOR_OBJECTIVE_TYPES.includes(objectiveType);
}

export function getPreObjectiveWindowSeconds(
  objectiveType: MajorObjectiveType,
): number {
  if (objectiveType === "baron" || objectiveType === "elder") {
    return 105;
  }

  return 90;
}

export function getPlayerTeamSide(context: DetectorContext): TeamSide | undefined {
  return context.match?.player.teamSide;
}

export function getResultForPlayerTeam(
  objective: TimelineObjectiveEvent,
  playerTeamSide?: TeamSide,
): DetectorObjectiveResultForPlayerTeam {
  if (!playerTeamSide || !objective.teamSide) {
    return "unknown";
  }

  return objective.teamSide === playerTeamSide ? "won" : "lost";
}

export function getObjectiveOutcomes(context: DetectorContext): DetectorObjectiveOutcome[] {
  const playerTeamSide = getPlayerTeamSide(context);
  const timelineOutcomes =
    context.timeline?.allObjectiveEvents.map((objective, index) => ({
      id: `timeline-objective-${index}-${objective.timestampSeconds}`,
      timestampSeconds: objective.timestampSeconds,
      objectiveType: objective.objectiveType,
      teamSide: objective.teamSide,
      resultForPlayerTeam: getResultForPlayerTeam(objective, playerTeamSide),
      tradeValue: "unknown" as DetectorTradeValue,
      contestability: "unknown" as const,
      playerPresence: "unknown" as const,
      evidenceAtomIds: [
        `objective-${objective.timestampSeconds}`,
        "objective_timestamp",
        "objective_result",
      ],
      notes: ["Mapped from normalized timeline objective event."],
    })) ?? [];

  return [...(context.objectiveOutcomes ?? []), ...timelineOutcomes].sort(
    (a, b) => a.timestampSeconds - b.timestampSeconds,
  );
}

export function getDeathEvidenceIds(death: TimelineDeathEvent): string[] {
  return [`death-${death.timestampSeconds}`, "death_timestamp"];
}

export function getObjectiveEvidenceIds(objective: DetectorObjectiveOutcome): string[] {
  return objective.evidenceAtomIds ?? [
    `objective-${objective.timestampSeconds}`,
    "objective_timestamp",
    "objective_result",
  ];
}

export function getDeathContext(
  context: DetectorContext,
  death: TimelineDeathEvent,
): DetectorDeathContext | undefined {
  return context.deathContexts?.find(
    (deathContext) => deathContext.timestampSeconds === death.timestampSeconds,
  );
}

export function findNextMajorObjectiveAfterDeath(
  context: DetectorContext,
  death: TimelineDeathEvent,
): DetectorObjectiveOutcome | undefined {
  return getObjectiveOutcomes(context).find((objective) => {
    if (!isMajorObjectiveType(objective.objectiveType)) {
      return false;
    }

    const secondsAfterDeath = objective.timestampSeconds - death.timestampSeconds;

    return (
      secondsAfterDeath >= 0 &&
      secondsAfterDeath <= getPreObjectiveWindowSeconds(objective.objectiveType)
    );
  });
}

export function isPreObjectiveDeath(
  death: TimelineDeathEvent,
  objective: DetectorObjectiveOutcome | undefined,
): boolean {
  if (!objective || !isMajorObjectiveType(objective.objectiveType)) {
    return false;
  }

  const secondsBeforeObjective = objective.timestampSeconds - death.timestampSeconds;

  return (
    secondsBeforeObjective >= 0 &&
    secondsBeforeObjective <= getPreObjectiveWindowSeconds(objective.objectiveType)
  );
}

export function isObjectiveLossForPlayerTeam(
  objective: DetectorObjectiveOutcome | undefined,
): boolean {
  return (
    objective?.resultForPlayerTeam === "lost" ||
    objective?.resultForPlayerTeam === "given"
  );
}

export function hasMeaningfulTrade(
  deathContext?: DetectorDeathContext,
  objective?: DetectorObjectiveOutcome,
): boolean {
  return (
    deathContext?.favourableTrade === true ||
    deathContext?.tradeValue === "meaningful" ||
    objective?.tradeValue === "meaningful"
  );
}

function getFrameTotalCs(frame: TimelineFrameSnapshot): number | undefined {
  if (frame.minionsKilled === undefined && frame.jungleMinionsKilled === undefined) {
    return undefined;
  }

  return (frame.minionsKilled ?? 0) + (frame.jungleMinionsKilled ?? 0);
}

function checkpointFromFrame(
  minute: DetectorCheckpointMinute,
  frame: TimelineFrameSnapshot | undefined,
): DetectorEconomyCheckpoint | undefined {
  if (!frame) {
    return undefined;
  }

  return {
    minute,
    timestampSeconds: frame.timestampSeconds,
    cs: getFrameTotalCs(frame),
    totalGold: frame.totalGold,
    xp: frame.xp,
    level: frame.level,
    roleAwareBaseline: false,
    evidenceAtomIds: [
      `checkpoint-${minute}`,
      `checkpoint_cs_${minute}`,
      `checkpoint_gold_${minute}`,
      `checkpoint_xp_${minute}`,
      `checkpoint_level_${minute}`,
    ],
    notes: ["Mapped from normalized timeline frame snapshot."],
  };
}

export function getEconomyCheckpoints(
  context: DetectorContext,
): DetectorEconomyCheckpoint[] {
  if (context.economyCheckpoints?.length) {
    return context.economyCheckpoints;
  }

  const playerTimeline = context.timeline?.playerTimeline;

  return [
    checkpointFromFrame(10, playerTimeline?.frameAt10),
    checkpointFromFrame(15, playerTimeline?.frameAt15),
    checkpointFromFrame(20, playerTimeline?.frameAt20),
  ].filter((checkpoint): checkpoint is DetectorEconomyCheckpoint => Boolean(checkpoint));
}

export function getCheckpointEvidenceIds(
  checkpoint: DetectorEconomyCheckpoint,
): string[] {
  return checkpoint.evidenceAtomIds ?? [`checkpoint-${checkpoint.minute}`];
}

export function hasRoleAwareCheckpointBaseline(
  checkpoint: DetectorEconomyCheckpoint,
): boolean {
  return (
    checkpoint.roleAwareBaseline === true ||
    checkpoint.baselineScope === "personal" ||
    checkpoint.baselineScope === "role_specific" ||
    checkpoint.baselineScope === "champion_specific" ||
    checkpoint.baselineScope === "comparable"
  );
}

export function checkpointHasComparableValues(
  checkpoint: DetectorEconomyCheckpoint,
): boolean {
  return (
    (checkpoint.cs !== undefined && checkpoint.baselineCs !== undefined) ||
    (checkpoint.totalGold !== undefined && checkpoint.baselineGold !== undefined) ||
    (checkpoint.xp !== undefined && checkpoint.baselineXp !== undefined) ||
    (checkpoint.level !== undefined && checkpoint.baselineLevel !== undefined)
  );
}

export function getCheckpointDeficitDetails(
  checkpoint: DetectorEconomyCheckpoint,
): string[] {
  const details: string[] = [];

  if (checkpoint.cs !== undefined && checkpoint.baselineCs !== undefined) {
    const delta = checkpoint.baselineCs - checkpoint.cs;
    if (delta >= 12 || delta >= checkpoint.baselineCs * 0.15) {
      details.push(`cs:${delta}`);
    }
  }

  if (checkpoint.totalGold !== undefined && checkpoint.baselineGold !== undefined) {
    const delta = checkpoint.baselineGold - checkpoint.totalGold;
    if (delta >= 500 || delta >= checkpoint.baselineGold * 0.12) {
      details.push(`gold:${delta}`);
    }
  }

  if (checkpoint.xp !== undefined && checkpoint.baselineXp !== undefined) {
    const delta = checkpoint.baselineXp - checkpoint.xp;
    if (delta >= 400 || delta >= checkpoint.baselineXp * 0.1) {
      details.push(`xp:${delta}`);
    }
  }

  if (checkpoint.level !== undefined && checkpoint.baselineLevel !== undefined) {
    const delta = checkpoint.baselineLevel - checkpoint.level;
    if (delta >= 1) {
      details.push(`level:${delta}`);
    }
  }

  return details;
}

export function isSevereCheckpointDeficit(
  checkpoint: DetectorEconomyCheckpoint,
): boolean {
  const details = getCheckpointDeficitDetails(checkpoint);

  if (details.length >= 2) {
    return true;
  }

  if (checkpoint.cs !== undefined && checkpoint.baselineCs !== undefined) {
    const delta = checkpoint.baselineCs - checkpoint.cs;
    if (delta >= 24 || delta >= checkpoint.baselineCs * 0.25) {
      return true;
    }
  }

  if (checkpoint.totalGold !== undefined && checkpoint.baselineGold !== undefined) {
    const delta = checkpoint.baselineGold - checkpoint.totalGold;
    if (delta >= 1000 || delta >= checkpoint.baselineGold * 0.2) {
      return true;
    }
  }

  return false;
}

export function isCheckpointDeficit(checkpoint: DetectorEconomyCheckpoint): boolean {
  return getCheckpointDeficitDetails(checkpoint).length > 0;
}

export function isMeaningfulTradeReturnKind(
  returnKind: DetectorTradeReturnKind,
): boolean {
  return (
    returnKind === "major_objective" ||
    returnKind === "tower" ||
    returnKind === "inhibitor" ||
    returnKind === "base_structure"
  );
}

export function isTradeReturnInsideWindow(
  objectiveTimestampSeconds: number,
  returnTimestampSeconds: number | undefined,
): boolean {
  if (returnTimestampSeconds === undefined) {
    return false;
  }

  const delta = returnTimestampSeconds - objectiveTimestampSeconds;

  return delta >= -20 && delta <= 75;
}

export function getTradeWindowEvidenceIds(tradeWindow: DetectorTradeWindow): string[] {
  return [
    ...getObjectiveEvidenceIds(tradeWindow.lostObjective),
    ...(tradeWindow.evidenceAtomIds ?? []),
  ];
}

export function getTradeWindows(context: DetectorContext): DetectorTradeWindow[] {
  if (context.tradeWindows?.length) {
    return context.tradeWindows;
  }

  return getObjectiveOutcomes(context)
    .filter((objective) => isObjectiveLossForPlayerTeam(objective))
    .map((objective) => ({
      lostObjective: objective,
      returnKind: "unknown" as const,
      returnValue: objective.tradeValue ?? "unknown",
      evidenceAtomIds: objective.evidenceAtomIds,
      notes: ["Derived from objective outcome trade value without return details."],
    }));
}

export function isSideRegionDeath(
  death: TimelineDeathEvent,
  deathContext?: DetectorDeathContext,
): boolean {
  return (
    deathContext?.sideRegion === true ||
    death.region === "top_lane" ||
    death.region === "bot_lane"
  );
}

export function isLateDeath(death: TimelineDeathEvent): boolean {
  return death.phase === "late" || death.timestampSeconds >= 1800;
}
