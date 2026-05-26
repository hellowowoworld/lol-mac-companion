import type {
  CoachingReview,
  MatchAnalysisSignal,
  NextGameFocus,
} from "./coaching.types";
import { coachingPlaybook } from "./coaching.playbook";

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
  primarySignal: MatchAnalysisSignal,
): string {
  const hashInput = [
    matchId ?? "no-match",
    primarySignal.category,
    primarySignal.title,
    primarySignal.severity,
    primarySignal.confidence,
  ].join("|");

  return `coaching-review-${stableHash(hashInput)}`;
}

function getNextGameFocus(primarySignal: MatchAnalysisSignal): NextGameFocus {
  const playbookEntry = coachingPlaybook[primarySignal.category];
  const duration =
    primarySignal.severity === "major" ? "next_3_games" : "next_game";

  return {
    title: playbookEntry.focusTitle,
    instruction: playbookEntry.instruction,
    duration,
    successCheck: playbookEntry.successCheck,
  };
}

function getWhatNotToOverclaim(primarySignal: MatchAnalysisSignal): string[] {
  const playbookEntry = coachingPlaybook[primarySignal.category];

  return Array.from(
    new Set([
      ...(primarySignal.dataLimitations ?? []),
      ...playbookEntry.forbiddenClaims,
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
  const primarySignal = rankedSignals[0].signal;
  const supportingSignals = rankedSignals
    .slice(1, 3)
    .map((rankedSignal) => rankedSignal.signal);

  return {
    id: buildReviewId(params.matchId, primarySignal),
    createdAt: new Date().toISOString(),
    matchId: params.matchId,
    detectedPattern: primarySignal,
    supportingSignals,
    nextGameFocus: getNextGameFocus(primarySignal),
    whatNotToOverclaim: getWhatNotToOverclaim(primarySignal),
  };
}
