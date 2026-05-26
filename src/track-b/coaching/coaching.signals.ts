import type {
  ImportedMatchSummary,
  LaneRole,
  MatchParticipant,
  PlayerBenchmarkSnapshot,
} from "./match-analysis.types";
import type { TimelineAnalysisSummary } from "./timeline-analysis.types";
import type { CoachingEvidence, MatchAnalysisSignal } from "./coaching.types";

type SignalSeverity = MatchAnalysisSignal["severity"];
type SignalConfidence = MatchAnalysisSignal["confidence"];
type TimelineCheckpointMinute = 10 | 15;
type TimelineCheckpointFrame = NonNullable<
  TimelineAnalysisSummary["playerTimeline"]["frameAt10"]
>;
type TimelineCheckpointGap = {
  minute: TimelineCheckpointMinute;
  metricLabel: string;
  currentValue: number;
  benchmarkValue: number;
  delta: number;
  isLarge: boolean;
};

const severityRank: Record<SignalSeverity, number> = {
  major: 0,
  moderate: 1,
  minor: 2,
};
const timelineCheckpointBenchmarkFields = [
  "averageCsAt10",
  "averageCsAt15",
  "averageGoldAt10",
  "averageGoldAt15",
  "averageXpAt10",
  "averageXpAt15",
  "averageLevelAt10",
  "averageLevelAt15",
] satisfies Array<keyof PlayerBenchmarkSnapshot>;
const timelineCheckpointBenchmarkScopePreference = [
  "champion_specific",
  "role_specific",
  "last_10",
] satisfies PlayerBenchmarkSnapshot["scope"][];

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function createPlayerEvidence(
  match: ImportedMatchSummary,
  label: string,
  detail: string,
): CoachingEvidence {
  return {
    source: "match_data",
    label,
    detail,
    matchId: match.matchId,
    relatedChampion: match.player.championName,
    relatedRole: match.player.role,
  };
}

function createBenchmarkEvidence(
  benchmark: PlayerBenchmarkSnapshot,
  label: string,
  detail: string,
): CoachingEvidence {
  return {
    source: "benchmark",
    label,
    detail: `${detail} Benchmark scope: ${benchmark.scope}; sample size: ${benchmark.sampleSize}.`,
    relatedChampion: benchmark.championName,
    relatedRole: benchmark.role,
  };
}

function getTeamKills(match: ImportedMatchSummary): number | null {
  const playerSide = match.player.teamSide;
  const alliedParticipants = match.participants.filter(
    (participant) => participant.teamSide === playerSide,
  );

  if (alliedParticipants.length === 0) {
    return null;
  }

  return alliedParticipants.reduce(
    (totalKills, participant) => totalKills + participant.kills,
    0,
  );
}

function deriveKillParticipation(
  player: MatchParticipant,
  teamKills: number,
): number | null {
  if (teamKills <= 0) {
    return null;
  }

  return (player.kills + player.assists) / teamKills;
}

function getBenchmarkForMetric(
  benchmarks: PlayerBenchmarkSnapshot[] | undefined,
  metric:
    | "averageCsPerMinute"
    | "averageDeaths"
    | "averageGoldEarned"
    | "averageKillParticipation"
    | "averageVisionScore",
): PlayerBenchmarkSnapshot | undefined {
  return benchmarks?.find((benchmark) => benchmark[metric] !== undefined);
}

function hasTimelineCheckpointBenchmark(
  benchmark: PlayerBenchmarkSnapshot,
): boolean {
  return timelineCheckpointBenchmarkFields.some(
    (field) =>
      typeof benchmark[field] === "number" &&
      Number.isFinite(benchmark[field]),
  );
}

function getTimelineCheckpointBenchmark(
  benchmarks: PlayerBenchmarkSnapshot[] | undefined,
): PlayerBenchmarkSnapshot | undefined {
  return timelineCheckpointBenchmarkScopePreference
    .map((scope) =>
      benchmarks?.find(
        (benchmark) =>
          benchmark.scope === scope && hasTimelineCheckpointBenchmark(benchmark),
      ),
    )
    .find(
      (benchmark): benchmark is PlayerBenchmarkSnapshot =>
        benchmark !== undefined,
    );
}

function getTotalCheckpointCs(
  frame: TimelineCheckpointFrame,
): number | undefined {
  if (
    frame.minionsKilled === undefined &&
    frame.jungleMinionsKilled === undefined
  ) {
    return undefined;
  }

  return (frame.minionsKilled ?? 0) + (frame.jungleMinionsKilled ?? 0);
}

function getCheckpointCsThreshold(role: LaneRole, minute: 10 | 15): number {
  if (role === "jungle") {
    return minute === 10 ? 35 : 60;
  }

  if (role === "support") {
    return minute === 10 ? 10 : 15;
  }

  return minute === 10 ? 55 : 85;
}

function createTimelineCheckpointEvidence(
  match: ImportedMatchSummary,
  frame: TimelineCheckpointFrame,
  minute: 10 | 15,
): CoachingEvidence {
  const totalCs = getTotalCheckpointCs(frame);
  const values = [
    `CS: ${totalCs !== undefined ? formatNumber(totalCs) : "unavailable"}`,
    `total gold: ${
      frame.totalGold !== undefined ? formatNumber(frame.totalGold) : "unavailable"
    }`,
  ];

  if (frame.xp !== undefined) {
    values.push(`XP: ${formatNumber(frame.xp)}`);
  }

  if (frame.level !== undefined) {
    values.push(`level: ${frame.level}`);
  }

  return {
    source: "timeline",
    label: `${minute}m economy checkpoint`,
    detail: `At ${minute}m, timeline values were ${values.join(", ")}.`,
    matchId: match.matchId,
    timestamp: String(frame.timestampSeconds),
    relatedChampion: match.player.championName,
    relatedRole: match.player.role,
  };
}

function createTimelineBenchmarkGap(
  minute: TimelineCheckpointMinute,
  metricLabel: string,
  currentValue: number | undefined,
  benchmarkValue: number | undefined,
  percentThreshold: number,
  absoluteThreshold: number,
): TimelineCheckpointGap | null {
  if (
    currentValue === undefined ||
    benchmarkValue === undefined ||
    !Number.isFinite(currentValue) ||
    !Number.isFinite(benchmarkValue)
  ) {
    return null;
  }

  const delta = benchmarkValue - currentValue;
  if (delta <= 0) {
    return null;
  }

  const percentGap = benchmarkValue > 0 ? delta / benchmarkValue : 0;
  const isMeaningful =
    percentGap >= percentThreshold || delta >= absoluteThreshold;

  if (!isMeaningful) {
    return null;
  }

  return {
    minute,
    metricLabel,
    currentValue,
    benchmarkValue,
    delta,
    isLarge:
      percentGap >= percentThreshold * 1.5 ||
      delta >= absoluteThreshold * 1.5,
  };
}

function createTimelineBenchmarkEvidence(
  match: ImportedMatchSummary,
  benchmark: PlayerBenchmarkSnapshot,
  gap: TimelineCheckpointGap,
): CoachingEvidence {
  return {
    source: "benchmark",
    label: `${gap.minute}m ${gap.metricLabel} checkpoint benchmark`,
    detail: `At ${gap.minute}m, current ${gap.metricLabel} was ${formatNumber(
      gap.currentValue,
    )}; local checkpoint benchmark average was ${formatNumber(
      gap.benchmarkValue,
    )}; delta was ${formatNumber(
      gap.delta,
    )} below benchmark. Benchmark scope: ${benchmark.scope}; sample size: ${
      benchmark.sampleSize
    }.`,
    matchId: match.matchId,
    relatedChampion: benchmark.championName ?? match.player.championName,
    relatedRole: benchmark.role ?? match.player.role,
  };
}

export function detectDeathCountSignal(
  match: ImportedMatchSummary,
  benchmark?: PlayerBenchmarkSnapshot,
): MatchAnalysisSignal | null {
  const deaths = match.player.deaths;
  const evidence = [
    createPlayerEvidence(
      match,
      "Player deaths",
      `Recorded deaths: ${deaths}.`,
    ),
  ];
  const dataLimitations = [
    "Death count alone does not identify whether deaths were forced, traded, or strategically acceptable.",
    "Timeline context is not available yet, so this does not locate when or why deaths happened.",
  ];

  let severity: SignalSeverity | null = null;
  let summary = "";

  if (benchmark?.averageDeaths !== undefined) {
    const averageDeaths = benchmark.averageDeaths;
    const deathDelta = deaths - averageDeaths;
    evidence.push(
      createBenchmarkEvidence(
        benchmark,
        "Average deaths benchmark",
        `Average deaths used for comparison: ${formatNumber(averageDeaths)}.`,
      ),
    );

    if (deathDelta < 2 && deaths < averageDeaths * 1.3) {
      return null;
    }

    if (deathDelta >= 4 || deaths >= averageDeaths * 1.8) {
      severity = "major";
    } else if (deathDelta >= 2.5 || deaths >= averageDeaths * 1.5) {
      severity = "moderate";
    } else {
      severity = "minor";
    }

    summary = `Deaths were ${formatNumber(deathDelta)} above the selected benchmark average.`;
  } else {
    if (deaths < 5) {
      return null;
    }

    if (deaths >= 10) {
      severity = "major";
    } else if (deaths >= 7) {
      severity = "moderate";
    } else {
      severity = "minor";
    }

    summary =
      "Deaths crossed a cautious fallback threshold because no death benchmark was available.";
    dataLimitations.push(
      "No personal or rank death benchmark was provided, so severity uses a simple fallback threshold.",
    );
  }

  return {
    category: "deaths_caught",
    title: "Elevated death count",
    summary,
    evidence,
    confidence: benchmark?.averageDeaths !== undefined ? "medium" : "low",
    severity,
    dataLimitations,
  };
}

export function detectFarmingGoldSignal(
  match: ImportedMatchSummary,
  benchmark?: PlayerBenchmarkSnapshot,
): MatchAnalysisSignal | null {
  const { csPerMinute, goldEarned } = match.player;
  const hasCsBenchmark = benchmark?.averageCsPerMinute !== undefined;
  const hasGoldBenchmark = benchmark?.averageGoldEarned !== undefined;

  if (
    csPerMinute === undefined &&
    goldEarned === undefined &&
    !hasCsBenchmark &&
    !hasGoldBenchmark
  ) {
    return null;
  }

  const evidence: CoachingEvidence[] = [];
  const dataLimitations = [
    "Farming and gold values do not explain lane state, recalls, roaming, or team resource allocation.",
    "Timeline context is not available yet, so this does not identify specific missed wave or reset moments.",
  ];
  const gaps: string[] = [];

  if (csPerMinute !== undefined) {
    evidence.push(
      createPlayerEvidence(
        match,
        "Player CS per minute",
        `CS per minute: ${formatNumber(csPerMinute)}.`,
      ),
    );
  }

  if (goldEarned !== undefined) {
    evidence.push(
      createPlayerEvidence(
        match,
        "Player gold earned",
        `Gold earned: ${formatNumber(goldEarned)}.`,
      ),
    );
  }

  if (benchmark?.averageCsPerMinute !== undefined) {
    const averageCsPerMinute = benchmark.averageCsPerMinute;
    evidence.push(
      createBenchmarkEvidence(
        benchmark,
        "CS per minute benchmark",
        `Average CS per minute used for comparison: ${formatNumber(averageCsPerMinute)}.`,
      ),
    );

    if (csPerMinute !== undefined) {
      const csDelta = csPerMinute - averageCsPerMinute;
      if (csDelta <= -1.5) {
        gaps.push(`CS per minute was ${formatNumber(Math.abs(csDelta))} below benchmark`);
      } else if (csDelta <= -0.8) {
        gaps.push(`CS per minute was ${formatNumber(Math.abs(csDelta))} slightly below benchmark`);
      }
    }
  }

  if (benchmark?.averageGoldEarned !== undefined) {
    const averageGoldEarned = benchmark.averageGoldEarned;
    evidence.push(
      createBenchmarkEvidence(
        benchmark,
        "Gold earned benchmark",
        `Average gold earned used for comparison: ${formatNumber(averageGoldEarned)}.`,
      ),
    );

    if (goldEarned !== undefined) {
      const goldDelta = goldEarned - averageGoldEarned;
      if (goldDelta <= -1500) {
        gaps.push(`gold earned was ${formatNumber(Math.abs(goldDelta))} below benchmark`);
      } else if (goldDelta <= -800) {
        gaps.push(`gold earned was ${formatNumber(Math.abs(goldDelta))} slightly below benchmark`);
      }
    }
  }

  if (gaps.length === 0) {
    return null;
  }

  const severity =
    gaps.some((gap) => !gap.includes("slightly")) ? "moderate" : "minor";

  return {
    category: "farming_gold",
    title: "Farm or gold trailed benchmark",
    summary: gaps.join("; ") + ".",
    evidence,
    confidence: "medium",
    severity,
    dataLimitations,
  };
}

export function detectVisionSignal(
  match: ImportedMatchSummary,
  benchmark?: PlayerBenchmarkSnapshot,
): MatchAnalysisSignal | null {
  const { visionScore } = match.player;
  const averageVisionScore = benchmark?.averageVisionScore;

  if (
    visionScore === undefined ||
    averageVisionScore === undefined ||
    benchmark === undefined
  ) {
    return null;
  }

  const visionDelta = visionScore - averageVisionScore;
  if (visionDelta > -8 && visionScore >= averageVisionScore * 0.75) {
    return null;
  }

  return {
    category: "map_awareness",
    title: "Vision score trailed benchmark",
    summary: `Vision score was ${formatNumber(Math.abs(visionDelta))} below the selected benchmark.`,
    evidence: [
      createPlayerEvidence(
        match,
        "Player vision score",
        `Vision score: ${formatNumber(visionScore)}.`,
      ),
      createBenchmarkEvidence(
        benchmark,
        "Vision score benchmark",
        `Average vision score used for comparison: ${formatNumber(averageVisionScore)}.`,
      ),
    ],
    confidence: "medium",
    severity: visionDelta <= -15 ? "moderate" : "minor",
    dataLimitations: [
      "Vision score is not the same as map awareness and should not be interpreted that way by itself.",
      "Ward timing, ward location, sweeper usage, and objective setup context are not available yet.",
    ],
  };
}

export function detectKillParticipationSignal(
  match: ImportedMatchSummary,
  benchmark?: PlayerBenchmarkSnapshot,
): MatchAnalysisSignal | null {
  const teamKills = getTeamKills(match);
  if (teamKills === null) {
    return null;
  }

  const killParticipation =
    match.player.killParticipation ??
    deriveKillParticipation(match.player, teamKills);

  if (killParticipation === null || killParticipation === undefined) {
    return null;
  }

  const evidence = [
    createPlayerEvidence(
      match,
      "Player kill participation",
      `Kill participation used: ${formatNumber(killParticipation * 100)}%. Team kills: ${teamKills}; player kills plus assists: ${
        match.player.kills + match.player.assists
      }.`,
    ),
  ];
  const dataLimitations = [
    "Kill participation does not explain whether the player should have joined more fights or whether fights were avoidable.",
    "Timeline, role assignment, side-lane state, and objective context are not available yet.",
  ];

  if (benchmark?.averageKillParticipation !== undefined) {
    const averageKillParticipation = benchmark.averageKillParticipation;
    const kpDelta = killParticipation - averageKillParticipation;
    evidence.push(
      createBenchmarkEvidence(
        benchmark,
        "Kill participation benchmark",
        `Average kill participation used for comparison: ${formatNumber(averageKillParticipation * 100)}%.`,
      ),
    );

    if (kpDelta > -0.12) {
      return null;
    }

    return {
      category: "teamfighting",
      title: "Kill participation trailed benchmark",
      summary: `Kill participation was ${formatNumber(Math.abs(kpDelta) * 100)} percentage points below the selected benchmark.`,
      evidence,
      confidence: "medium",
      severity: kpDelta <= -0.25 ? "moderate" : "minor",
      dataLimitations,
    };
  }

  if (killParticipation >= 0.35) {
    return null;
  }

  dataLimitations.push(
    "No kill participation benchmark was provided, so severity uses a cautious fallback threshold.",
  );

  return {
    category: "teamfighting",
    title: "Low kill participation data point",
    summary:
      "Kill participation was below the fallback threshold for a standalone match-data signal.",
    evidence,
    confidence: "medium",
    severity: killParticipation < 0.25 ? "moderate" : "minor",
    dataLimitations,
  };
}

export function detectPreObjectiveDeathSignal(
  match: ImportedMatchSummary,
  timeline: TimelineAnalysisSummary,
): MatchAnalysisSignal | null {
  const preObjectiveDeaths = timeline.playerTimeline.deaths.filter(
    (death) =>
      death.secondsBeforeObjective !== undefined &&
      death.secondsBeforeObjective >= 0 &&
      death.secondsBeforeObjective <= 90,
  );

  if (preObjectiveDeaths.length === 0) {
    return null;
  }

  const evidence = preObjectiveDeaths.map((death): CoachingEvidence => {
    const objectiveText = death.nearbyObjectiveType
      ? ` before ${death.nearbyObjectiveType}`
      : " before an objective";

    return {
      source: "timeline",
      label: "Player death before objective window",
      detail: `The timeline shows a player death at ${death.timestampSeconds}s, ${death.secondsBeforeObjective}s${objectiveText}.`,
      matchId: match.matchId,
      timestamp: String(death.timestampSeconds),
      relatedChampion: match.player.championName,
      relatedRole: match.player.role,
    };
  });

  const hasDeathWithin45Seconds = preObjectiveDeaths.some(
    (death) =>
      death.secondsBeforeObjective !== undefined &&
      death.secondsBeforeObjective <= 45,
  );
  const severity: SignalSeverity =
    preObjectiveDeaths.length >= 2
      ? "major"
      : hasDeathWithin45Seconds
        ? "moderate"
        : "minor";

  return {
    category: "objective_setup",
    title: "Deaths before objective windows",
    summary: `The timeline shows ${preObjectiveDeaths.length} player death${
      preObjectiveDeaths.length === 1 ? "" : "s"
    } within 90 seconds before an objective window.`,
    evidence,
    confidence: "medium",
    severity,
    dataLimitations: [
      "Objective timing is measurable from normalized timeline data.",
      "It does not prove the death caused the objective outcome.",
      "It does not know team comms, hidden information, or whether the fight was intentionally forced.",
    ],
  };
}

export function detectTimelineEconomyCheckpointSignal(
  match: ImportedMatchSummary,
  timeline: TimelineAnalysisSummary,
  benchmark?: PlayerBenchmarkSnapshot,
): MatchAnalysisSignal | null {
  const checkpointFrames = [
    { minute: 10 as const, frame: timeline.playerTimeline.frameAt10 },
    { minute: 15 as const, frame: timeline.playerTimeline.frameAt15 },
  ].filter(
    (
      checkpoint,
    ): checkpoint is { minute: 10 | 15; frame: TimelineCheckpointFrame } =>
      checkpoint.frame !== undefined,
  );

  if (checkpointFrames.length === 0) {
    return null;
  }

  if (benchmark && hasTimelineCheckpointBenchmark(benchmark)) {
    const frameAt10 = timeline.playerTimeline.frameAt10;
    const frameAt15 = timeline.playerTimeline.frameAt15;
    const gaps = [
      createTimelineBenchmarkGap(
        10,
        "CS",
        frameAt10 ? getTotalCheckpointCs(frameAt10) : undefined,
        benchmark.averageCsAt10,
        0.15,
        12,
      ),
      createTimelineBenchmarkGap(
        15,
        "CS",
        frameAt15 ? getTotalCheckpointCs(frameAt15) : undefined,
        benchmark.averageCsAt15,
        0.15,
        12,
      ),
      createTimelineBenchmarkGap(
        10,
        "gold",
        frameAt10?.totalGold,
        benchmark.averageGoldAt10,
        0.12,
        500,
      ),
      createTimelineBenchmarkGap(
        15,
        "gold",
        frameAt15?.totalGold,
        benchmark.averageGoldAt15,
        0.12,
        500,
      ),
      createTimelineBenchmarkGap(
        10,
        "XP",
        frameAt10?.xp,
        benchmark.averageXpAt10,
        0.1,
        400,
      ),
      createTimelineBenchmarkGap(
        15,
        "XP",
        frameAt15?.xp,
        benchmark.averageXpAt15,
        0.1,
        400,
      ),
      createTimelineBenchmarkGap(
        10,
        "level",
        frameAt10?.level,
        benchmark.averageLevelAt10,
        Number.POSITIVE_INFINITY,
        1,
      ),
      createTimelineBenchmarkGap(
        15,
        "level",
        frameAt15?.level,
        benchmark.averageLevelAt15,
        Number.POSITIVE_INFINITY,
        1,
      ),
    ].filter((gap): gap is TimelineCheckpointGap => gap !== null);

    if (gaps.length === 0) {
      return null;
    }

    const confidence: SignalConfidence =
      benchmark.sampleSize >= 8 ? "high" : "medium";
    const severity: SignalSeverity =
      gaps.length > 1 || gaps.some((gap) => gap.isLarge)
        ? "moderate"
        : "minor";
    const gapSummary = gaps
      .map(
        (gap) =>
          `${gap.minute}m ${gap.metricLabel} trailed by ${formatNumber(
            gap.delta,
          )}`,
      )
      .join("; ");

    return {
      category: "farming_gold",
      title: "Early economy checkpoint",
      summary: `Timeline checkpoint values trailed your local checkpoint benchmark: ${gapSummary}.`,
      evidence: gaps.map((gap) =>
        createTimelineBenchmarkEvidence(match, benchmark, gap),
      ),
      confidence,
      severity,
      dataLimitations: [
        "This is based on local imported timeline history, not rank/global data.",
        "Checkpoint values do not explain lane state, matchup, recalls, roams, support/jungle context, or why economy was lower.",
        "Missing timeline values are ignored instead of treated as zero.",
      ],
    };
  }

  const role = match.player.role;
  const lowCheckpoints = checkpointFrames.filter(({ minute, frame }) => {
    const totalCs = getTotalCheckpointCs(frame);

    return (
      totalCs !== undefined &&
      totalCs < getCheckpointCsThreshold(role, minute)
    );
  });

  if (lowCheckpoints.length === 0) {
    return null;
  }

  const lowCheckpointText = lowCheckpoints
    .map(({ minute, frame }) => {
      const totalCs = getTotalCheckpointCs(frame);
      const threshold = getCheckpointCsThreshold(role, minute);

      return `${minute}m CS ${formatNumber(totalCs ?? 0)} was below the fallback threshold of ${threshold}`;
    })
    .join("; ");
  const severity: SignalSeverity =
    lowCheckpoints.length === 2 ? "moderate" : "minor";
  const confidence =
    role !== "unknown" && checkpointFrames.length === 2 ? "medium" : "low";

  return {
    category: "farming_gold",
    title: "Early economy checkpoint",
    summary: `Timeline checkpoint data showed lower early CS than the cautious fallback threshold: ${lowCheckpointText}.`,
    evidence: checkpointFrames.map(({ minute, frame }) =>
      createTimelineCheckpointEvidence(match, frame, minute),
    ),
    confidence,
    severity,
    dataLimitations: [
      "This uses fallback thresholds, not personal checkpoint benchmarks.",
      "CS expectations vary by role, matchup, lane state, roams, and support/jungle context.",
      "Timeline values do not explain why economy was low.",
    ],
  };
}

export function collectInitialMatchSignals(
  match: ImportedMatchSummary,
  benchmarks?: PlayerBenchmarkSnapshot[],
  timeline?: TimelineAnalysisSummary,
): MatchAnalysisSignal[] {
  const deathBenchmark = getBenchmarkForMetric(benchmarks, "averageDeaths");
  const farmingBenchmark =
    getBenchmarkForMetric(benchmarks, "averageCsPerMinute") ??
    getBenchmarkForMetric(benchmarks, "averageGoldEarned");
  const visionBenchmark = getBenchmarkForMetric(
    benchmarks,
    "averageVisionScore",
  );
  const killParticipationBenchmark = getBenchmarkForMetric(
    benchmarks,
    "averageKillParticipation",
  );
  const timelineCheckpointBenchmark = getTimelineCheckpointBenchmark(benchmarks);

  return [
    detectDeathCountSignal(match, deathBenchmark),
    detectFarmingGoldSignal(match, farmingBenchmark),
    detectVisionSignal(match, visionBenchmark),
    detectKillParticipationSignal(match, killParticipationBenchmark),
    timeline ? detectPreObjectiveDeathSignal(match, timeline) : null,
    timeline
      ? detectTimelineEconomyCheckpointSignal(
          match,
          timeline,
          timelineCheckpointBenchmark,
        )
      : null,
  ]
    .filter((signal): signal is MatchAnalysisSignal => signal !== null)
    .sort(
      (firstSignal, secondSignal) =>
        severityRank[firstSignal.severity] - severityRank[secondSignal.severity],
    );
}
