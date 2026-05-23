import type {
  ImportedMatchSummary,
  LaneRole,
  PlayerBenchmarkSnapshot,
} from "../coaching/match-analysis.types";
import { loadImportedMatchBundles } from "./match-import.storage";

const MIN_BENCHMARK_SAMPLE_SIZE = 3;
const RECENT_BENCHMARK_MATCH_LIMIT = 10;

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
