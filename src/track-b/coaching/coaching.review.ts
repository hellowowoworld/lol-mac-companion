import type {
  CoachingReview,
  MatchAnalysisSignal,
  NextGameFocus,
} from "./coaching.types";

type BuildDeterministicCoachingReviewParams = {
  matchId?: string;
  signals: MatchAnalysisSignal[];
};

type RankedSignal = {
  signal: MatchAnalysisSignal;
  inputIndex: number;
};

const severityRank: Record<MatchAnalysisSignal["severity"], number> = {
  major: 0,
  moderate: 1,
  minor: 2,
};

const confidenceRank: Record<MatchAnalysisSignal["confidence"], number> = {
  high: 0,
  medium: 1,
  low: 2,
};

function stableHash(value: string): string {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }

  return hash.toString(36);
}

function rankSignals(signals: MatchAnalysisSignal[]): RankedSignal[] {
  return signals
    .map((signal, inputIndex) => ({ signal, inputIndex }))
    .sort((firstSignal, secondSignal) => {
      const severityDelta =
        severityRank[firstSignal.signal.severity] -
        severityRank[secondSignal.signal.severity];

      if (severityDelta !== 0) {
        return severityDelta;
      }

      const confidenceDelta =
        confidenceRank[firstSignal.signal.confidence] -
        confidenceRank[secondSignal.signal.confidence];

      if (confidenceDelta !== 0) {
        return confidenceDelta;
      }

      return firstSignal.inputIndex - secondSignal.inputIndex;
    });
}

function buildReviewId(
  matchId: string | undefined,
  detectedPattern: MatchAnalysisSignal,
): string {
  const hashInput = [
    matchId ?? "no-match",
    detectedPattern.category,
    detectedPattern.title,
    detectedPattern.severity,
    detectedPattern.confidence,
  ].join("|");

  return `coaching-review-${stableHash(hashInput)}`;
}

function getNextGameFocus(
  detectedPattern: MatchAnalysisSignal,
): NextGameFocus {
  const duration =
    detectedPattern.severity === "major" ? "next_3_games" : "next_game";

  switch (detectedPattern.category) {
    case "deaths_caught":
      return {
        title: "Reduce avoidable deaths",
        instruction:
          "For the next game, pause before entering fog, chasing past vision, or fighting while down resources.",
        duration,
      };
    case "objective_setup":
      return {
        title: "Stay alive before objective setup",
        instruction:
          "For the next game, do not enter fog alone within 75 seconds of dragon, herald, or baron.",
        duration,
      };
    case "farming_gold":
      return {
        title: "Stabilize early economy",
        instruction:
          "For the next game, track your 10m and 15m farm/gold checkpoints and avoid low-value fights before first item timing.",
        duration,
      };
    case "map_awareness":
      return {
        title: "Improve vision routine",
        instruction:
          "For the next game, place vision before pushing past river and reset with objective timers in mind.",
        duration,
      };
    case "teamfighting":
      return {
        title: "Choose fights more selectively",
        instruction:
          "For the next game, join fights only when you can arrive on time and identify a clear target or cooldown advantage.",
        duration,
      };
    case "positioning":
      return {
        title: "Review positioning before fights",
        instruction:
          "For the next game, check whether a frontline or escape path exists before stepping forward.",
        duration,
      };
    case "champion_comfort":
      return {
        title: "Prioritize comfort picks",
        instruction:
          "For the next game, choose a champion you can execute without spending attention on mechanics.",
        duration,
      };
    case "tilt_focus":
      return {
        title: "Protect focus between games",
        instruction:
          "For the next game, take a short reset before queueing if the last game felt frustrating or autopiloted.",
        duration,
      };
    case "lane_head_to_head":
      return {
        title: "Stabilize lane matchup",
        instruction:
          "For the next game, prioritize wave state and safe trading before forcing lane advantages.",
        duration,
      };
    case "jungle_interaction":
      return {
        title: "Track jungle pressure",
        instruction:
          "For the next game, play the first 10 minutes around jungle information before committing forward.",
        duration,
      };
    case "benchmark_delta":
      return {
        title: "Return to personal baseline",
        instruction:
          "For the next game, focus on one metric that fell below your recent local baseline.",
        duration,
      };
    default:
      return {
        title: "Focus on one measurable improvement",
        instruction:
          "For the next game, choose one trackable behavior and judge only that.",
        duration,
      };
  }
}

function getWhatNotToOverclaim(
  detectedPattern: MatchAnalysisSignal,
): string[] {
  return Array.from(
    new Set([
      ...(detectedPattern.dataLimitations ?? []),
      "This review is generated from match/timeline data, not full replay understanding.",
      "It cannot infer intent, team comms, hidden information, or exact decision quality.",
    ]),
  );
}

export function buildDeterministicCoachingReview(
  params: BuildDeterministicCoachingReviewParams,
): CoachingReview | null {
  if (params.signals.length === 0) {
    return null;
  }

  const rankedSignals = rankSignals(params.signals);
  const detectedPattern = rankedSignals[0].signal;
  const supportingSignals = rankedSignals
    .slice(1, 3)
    .map((rankedSignal) => rankedSignal.signal);

  return {
    id: buildReviewId(params.matchId, detectedPattern),
    createdAt: new Date().toISOString(),
    matchId: params.matchId,
    detectedPattern,
    supportingSignals,
    nextGameFocus: getNextGameFocus(detectedPattern),
    whatNotToOverclaim: getWhatNotToOverclaim(detectedPattern),
  };
}
