import type {
  ImportedMatchSummary,
  LaneRole,
  PlayerBenchmarkSnapshot,
} from "../coaching/match-analysis.types";
import type { ImportedMatchSignalBundle } from "./match-import.service";
import { loadImportedMatchBundles } from "./match-import.storage";

const MIN_BENCHMARK_SAMPLE_SIZE = 3;
const RECENT_BENCHMARK_MATCH_LIMIT = 10;

type TimelineCheckpointFrame = NonNullable<
  NonNullable<ImportedMatchSignalBundle["timeline"]>["playerTimeline"]["frameAt10"]
>;

type TimelineCheckpointMetrics = Pick<
  PlayerBenchmarkSnapshot,
  | "averageCsAt10"
  | "averageCsAt15"
  | "averageGoldAt10"
  | "averageGoldAt15"
  | "averageXpAt10"
  | "averageXpAt15"
  | "averageLevelAt10"
  | "averageLevelAt15"
> & {
  match: ImportedMatchSummary;
};

function averageDefined(values: Array<number | undefined>): number | undefined {
  const definedValues = values.filter(
    (value): value is number =>
      typeof value === "number" && Number.isFinite(value),
  );

  if (definedValues.length === 0) {
    return undefined;
  }

  return (
    definedValues.reduce((total, value) => total + value, 0) /
    definedValues.length
  );
}

function buildBenchmarkSnapshot(
  matches: ImportedMatchSummary[],
  baseSnapshot: Pick<
    PlayerBenchmarkSnapshot,
    "scope" | "championName" | "role"
  >,
  notes: string[],
): PlayerBenchmarkSnapshot | null {
  if (matches.length < MIN_BENCHMARK_SAMPLE_SIZE) {
    return null;
  }

  return {
    ...baseSnapshot,
    sampleSize: matches.length,
    averageDeaths: averageDefined(
      matches.map((match) => match.player.deaths),
    ),
    averageCsPerMinute: averageDefined(
      matches.map((match) => match.player.csPerMinute),
    ),
    averageKillParticipation: averageDefined(
      matches.map((match) => match.player.killParticipation),
    ),
    averageDamageShare: averageDefined(
      matches.map((match) => match.player.damageShare),
    ),
    averageVisionScore: averageDefined(
      matches.map((match) => match.player.visionScore),
    ),
    averageGoldEarned: averageDefined(
      matches.map((match) => match.player.goldEarned),
    ),
    notes,
  };
}

function getTotalCheckpointCs(
  frame?: TimelineCheckpointFrame,
): number | undefined {
  if (
    !frame ||
    (frame.minionsKilled === undefined &&
      frame.jungleMinionsKilled === undefined)
  ) {
    return undefined;
  }

  return (frame.minionsKilled ?? 0) + (frame.jungleMinionsKilled ?? 0);
}

function extractTimelineCheckpointMetrics(
  record: ImportedMatchSignalBundle,
): TimelineCheckpointMetrics | null {
  if (!record.match || !record.timeline) {
    return null;
  }

  const frameAt10 = record.timeline.playerTimeline.frameAt10;
  const frameAt15 = record.timeline.playerTimeline.frameAt15;
  const metrics: TimelineCheckpointMetrics = {
    match: record.match,
    averageCsAt10: getTotalCheckpointCs(frameAt10),
    averageCsAt15: getTotalCheckpointCs(frameAt15),
    averageGoldAt10: frameAt10?.totalGold,
    averageGoldAt15: frameAt15?.totalGold,
    averageXpAt10: frameAt10?.xp,
    averageXpAt15: frameAt15?.xp,
    averageLevelAt10: frameAt10?.level,
    averageLevelAt15: frameAt15?.level,
  };

  const hasAnyCheckpointValue = Object.entries(metrics).some(
    ([key, value]) =>
      key !== "match" && typeof value === "number" && Number.isFinite(value),
  );

  return hasAnyCheckpointValue ? metrics : null;
}

function buildTimelineCheckpointBenchmarkSnapshot(
  records: ImportedMatchSignalBundle[],
  baseSnapshot: Pick<
    PlayerBenchmarkSnapshot,
    "scope" | "championName" | "role"
  >,
  notes: string[],
): PlayerBenchmarkSnapshot | null {
  const checkpointMetrics = records
    .map(extractTimelineCheckpointMetrics)
    .filter(
      (metrics): metrics is TimelineCheckpointMetrics => metrics !== null,
    );

  if (checkpointMetrics.length < MIN_BENCHMARK_SAMPLE_SIZE) {
    return null;
  }

  return {
    ...baseSnapshot,
    sampleSize: checkpointMetrics.length,
    averageCsAt10: averageDefined(
      checkpointMetrics.map((metrics) => metrics.averageCsAt10),
    ),
    averageCsAt15: averageDefined(
      checkpointMetrics.map((metrics) => metrics.averageCsAt15),
    ),
    averageGoldAt10: averageDefined(
      checkpointMetrics.map((metrics) => metrics.averageGoldAt10),
    ),
    averageGoldAt15: averageDefined(
      checkpointMetrics.map((metrics) => metrics.averageGoldAt15),
    ),
    averageXpAt10: averageDefined(
      checkpointMetrics.map((metrics) => metrics.averageXpAt10),
    ),
    averageXpAt15: averageDefined(
      checkpointMetrics.map((metrics) => metrics.averageXpAt15),
    ),
    averageLevelAt10: averageDefined(
      checkpointMetrics.map((metrics) => metrics.averageLevelAt10),
    ),
    averageLevelAt15: averageDefined(
      checkpointMetrics.map((metrics) => metrics.averageLevelAt15),
    ),
    notes,
  };
}

export function buildRecentPersonalBenchmark(
  matches: ImportedMatchSummary[],
): PlayerBenchmarkSnapshot | null {
  const recentMatches = matches.slice(0, RECENT_BENCHMARK_MATCH_LIMIT);

  return buildBenchmarkSnapshot(
    recentMatches,
    { scope: "last_10" },
    [
      "Based on local imported match history only.",
      "This is not a rank, global, or Riot-wide benchmark.",
    ],
  );
}

export function buildRoleSpecificBenchmark(
  matches: ImportedMatchSummary[],
  role: LaneRole,
): PlayerBenchmarkSnapshot | null {
  const roleMatches = matches.filter((match) => match.player.role === role);

  return buildBenchmarkSnapshot(
    roleMatches,
    { scope: "role_specific", role },
    [
      "Based on local imported match history only for this role.",
      "This is not a rank, global, or Riot-wide benchmark.",
    ],
  );
}

export function buildChampionSpecificBenchmark(
  matches: ImportedMatchSummary[],
  championName: string,
): PlayerBenchmarkSnapshot | null {
  const normalizedChampionName = championName.toLocaleLowerCase();
  const championMatches = matches.filter(
    (match) =>
      match.player.championName.toLocaleLowerCase() ===
      normalizedChampionName,
  );

  return buildBenchmarkSnapshot(
    championMatches,
    { scope: "champion_specific", championName },
    [
      "Based on local imported match history only for this champion.",
      "This is not a rank, global, or Riot-wide benchmark.",
    ],
  );
}

export function buildRecentTimelineCheckpointBenchmark(
  records: ImportedMatchSignalBundle[],
): PlayerBenchmarkSnapshot | null {
  const recentRecords = records.slice(0, RECENT_BENCHMARK_MATCH_LIMIT);

  return buildTimelineCheckpointBenchmarkSnapshot(
    recentRecords,
    { scope: "last_10" },
    [
      "Based on local imported timeline history only.",
      "This is not a rank, global, or Riot-wide checkpoint benchmark.",
    ],
  );
}

export function buildRoleSpecificTimelineCheckpointBenchmark(
  records: ImportedMatchSignalBundle[],
  role: LaneRole,
): PlayerBenchmarkSnapshot | null {
  const roleRecords = records.filter((record) => record.match?.player.role === role);

  return buildTimelineCheckpointBenchmarkSnapshot(
    roleRecords,
    { scope: "role_specific", role },
    [
      "Based on local imported timeline history only for this role.",
      "This is not a rank, global, or Riot-wide checkpoint benchmark.",
    ],
  );
}

export function buildChampionSpecificTimelineCheckpointBenchmark(
  records: ImportedMatchSignalBundle[],
  championName: string,
): PlayerBenchmarkSnapshot | null {
  const normalizedChampionName = championName.toLocaleLowerCase();
  const championRecords = records.filter(
    (record) =>
      record.match?.player.championName.toLocaleLowerCase() ===
      normalizedChampionName,
  );

  return buildTimelineCheckpointBenchmarkSnapshot(
    championRecords,
    { scope: "champion_specific", championName },
    [
      "Based on local imported timeline history only for this champion.",
      "This is not a rank, global, or Riot-wide checkpoint benchmark.",
    ],
  );
}

export function buildAvailablePersonalBenchmarks(
  currentMatch: ImportedMatchSummary,
): PlayerBenchmarkSnapshot[] {
  const previousMatches = loadImportedMatchBundles()
    .map((bundle) => bundle.match)
    .filter(
      (match): match is ImportedMatchSummary =>
        match !== undefined && match.matchId !== currentMatch.matchId,
    );

  return [
    buildRecentPersonalBenchmark(previousMatches),
    buildRoleSpecificBenchmark(previousMatches, currentMatch.player.role),
    buildChampionSpecificBenchmark(
      previousMatches,
      currentMatch.player.championName,
    ),
  ].filter(
    (benchmark): benchmark is PlayerBenchmarkSnapshot => benchmark !== null,
  );
}

export function buildAvailableTimelineCheckpointBenchmarks(
  currentMatch: ImportedMatchSummary,
): PlayerBenchmarkSnapshot[] {
  const previousRecords = loadImportedMatchBundles().filter(
    (record) => record.match?.matchId !== currentMatch.matchId,
  );

  return [
    buildRecentTimelineCheckpointBenchmark(previousRecords),
    buildRoleSpecificTimelineCheckpointBenchmark(
      previousRecords,
      currentMatch.player.role,
    ),
    buildChampionSpecificTimelineCheckpointBenchmark(
      previousRecords,
      currentMatch.player.championName,
    ),
  ].filter(
    (benchmark): benchmark is PlayerBenchmarkSnapshot => benchmark !== null,
  );
}
