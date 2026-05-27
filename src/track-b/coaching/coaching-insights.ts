import type {
  CoachingInsight,
  CoachingInsightConfidence,
  CoachingInsightEvidenceBullet,
  CoachingInsightScope,
} from "./coaching-insight.types";
import type {
  CoachingSignalCategory,
  MatchAnalysisSignal,
} from "./coaching.types";
import type { ImportedMatchSignalBundle } from "../matches/match-import.service";

type BuildCoachingInsightsParams = {
  latestBundle: ImportedMatchSignalBundle;
  recentBundles: ImportedMatchSignalBundle[];
};

const objectiveSetupCategory: CoachingSignalCategory = "objective_setup";
const economyCategory: CoachingSignalCategory = "farming_gold";

function getInsightId(
  latestBundle: ImportedMatchSignalBundle,
  category: CoachingSignalCategory,
): string {
  return `insight-${latestBundle.matchId ?? "unknown"}-${category}`;
}

function countRecentMatchingBundles(
  latestBundle: ImportedMatchSignalBundle,
  recentBundles: ImportedMatchSignalBundle[],
  category: CoachingSignalCategory,
): number {
  return recentBundles.filter((bundle) => {
    if (bundle === latestBundle) {
      return false;
    }

    if (latestBundle.matchId && bundle.matchId === latestBundle.matchId) {
      return false;
    }

    return bundle.signals.some((signal) => signal.category === category);
  }).length;
}

function hasBenchmarkHistoryEvidence(signal: MatchAnalysisSignal): boolean {
  return signal.evidence.some((evidence) => {
    const detail = evidence.detail.toLowerCase();

    return (
      (evidence.source === "benchmark" || evidence.source === "history") &&
      detail.includes("sample size")
    );
  });
}

function getScope(
  matchingRecentBundleCount: number,
  signal: MatchAnalysisSignal,
): CoachingInsightScope {
  if (matchingRecentBundleCount >= 2 || hasBenchmarkHistoryEvidence(signal)) {
    return "recent_trend";
  }

  return "single_match";
}

function getInsightConfidence(
  signal: MatchAnalysisSignal,
): CoachingInsightConfidence {
  return signal.confidence;
}

function ensureSentence(text: string): string {
  const trimmedText = text.trim();

  if (!trimmedText) {
    return trimmedText;
  }

  return /[.!?]$/.test(trimmedText) ? trimmedText : `${trimmedText}.`;
}

function getMeasuredFactBullets(
  signal: MatchAnalysisSignal,
): CoachingInsightEvidenceBullet[] {
  return signal.evidence.slice(0, 2).map((evidence) => ({
    kind: "measured_fact",
    text: ensureSentence(evidence.detail),
    sourceSignalTitles: [signal.title],
  }));
}

function getHistoryContextBullet(
  signal: MatchAnalysisSignal,
  matchingRecentBundleCount: number,
  fallbackText: string,
): CoachingInsightEvidenceBullet | null {
  if (matchingRecentBundleCount >= 2) {
    return {
      kind: "history_context",
      text: `Similar ${signal.category.replace(
        /_/g,
        " ",
      )} signals appeared in ${matchingRecentBundleCount} recent imported matches.`,
      sourceSignalTitles: [signal.title],
    };
  }

  if (hasBenchmarkHistoryEvidence(signal)) {
    return {
      kind: "history_context",
      text: fallbackText,
      sourceSignalTitles: [signal.title],
    };
  }

  return null;
}

function getLimitationBullet(
  signal: MatchAnalysisSignal,
  fallbackText: string,
): CoachingInsightEvidenceBullet {
  return {
    kind: "limitation",
    text: ensureSentence(signal.dataLimitations?.[0] ?? fallbackText),
    sourceSignalTitles: [signal.title],
  };
}

function getMatchingObjectiveSignal(
  signals: MatchAnalysisSignal[],
): MatchAnalysisSignal | undefined {
  return signals.find((signal) => signal.category === objectiveSetupCategory);
}

function getMatchingEconomyCheckpointSignal(
  signals: MatchAnalysisSignal[],
): MatchAnalysisSignal | undefined {
  return signals.find((signal) => {
    const titleAndSummary = `${signal.title} ${signal.summary}`.toLowerCase();

    return (
      signal.category === economyCategory && titleAndSummary.includes("checkpoint")
    );
  });
}

function buildObjectiveSetupInsight(
  latestBundle: ImportedMatchSignalBundle,
  recentBundles: ImportedMatchSignalBundle[],
  signal: MatchAnalysisSignal,
): CoachingInsight {
  const matchingRecentBundleCount = countRecentMatchingBundles(
    latestBundle,
    recentBundles,
    objectiveSetupCategory,
  );
  const scope = getScope(matchingRecentBundleCount, signal);
  const confidence = getInsightConfidence(signal);
  const historyContext = getHistoryContextBullet(
    signal,
    matchingRecentBundleCount,
    "This signal includes local history or benchmark evidence, so it may be more than a one-game note.",
  );
  const measuredFacts = getMeasuredFactBullets(signal);
  const derivedRelation: CoachingInsightEvidenceBullet = {
    kind: "derived_relation",
    text:
      "Dying shortly before a major objective can reduce your setup time, vision control, and ability to arrive ready for the fight.",
    sourceSignalTitles: [signal.title],
  };
  const limitation = getLimitationBullet(
    signal,
    "This does not prove the death caused the objective result.",
  );
  const evidence = [
    ...measuredFacts,
    derivedRelation,
    ...(historyContext ? [historyContext] : []),
    limitation,
  ];

  return {
    id: getInsightId(latestBundle, objectiveSetupCategory),
    title:
      scope === "recent_trend"
        ? "Objective setup timing may be a recurring issue"
        : "Objective setup timing is worth reviewing",
    scope,
    confidence,
    summary:
      "There is evidence that deaths near objective windows may be making setup harder.",
    evidence,
    chain: {
      chainType: "objective_setup_timing",
      links: evidence,
      hypothesis: {
        text:
          "Your objective windows may be getting harder because deaths close to objectives reduce your setup time.",
        confidence,
        wouldStrengthen: [
          "Multiple recent matches show deaths within 90 seconds before major objectives.",
          "Objective events after those deaths show the enemy team gaining dragon, herald, or baron.",
        ],
        wouldWeaken: [
          "Those deaths were intentional trades for a larger team advantage.",
          "Your team still secured the objective or reset safely after the death.",
        ],
      },
      notToOverclaim: [
        "This does not prove the death caused the objective result.",
        "This does not know team comms, hidden information, or whether the fight was intentionally forced.",
      ],
    },
    suggestedFocus: {
      title: "Protect objective setup windows",
      instruction:
        "For the next game, treat the 75 seconds before dragon, herald, or baron as a low-risk window: no solo fog checks and no greedy chase unless vision is secured.",
      successCheck:
        "After the game, count deaths within 90 seconds before major objectives.",
    },
  };
}

function buildEconomyCheckpointInsight(
  latestBundle: ImportedMatchSignalBundle,
  recentBundles: ImportedMatchSignalBundle[],
  signal: MatchAnalysisSignal,
): CoachingInsight {
  const matchingRecentBundleCount = countRecentMatchingBundles(
    latestBundle,
    recentBundles,
    economyCategory,
  );
  const scope = getScope(matchingRecentBundleCount, signal);
  const confidence = getInsightConfidence(signal);
  const historyContext = getHistoryContextBullet(
    signal,
    matchingRecentBundleCount,
    "This signal used local benchmark or history evidence, so it may reflect more than a generic threshold.",
  );
  const measuredFacts = getMeasuredFactBullets(signal);
  const derivedRelation: CoachingInsightEvidenceBullet = {
    kind: "derived_relation",
    text:
      "Early CS, gold, XP, or level gaps can delay item timing and make early fights or objective contests harder.",
    sourceSignalTitles: [signal.title],
  };
  const limitation = getLimitationBullet(
    signal,
    "Economy values do not prove lane was lost or explain why the gap happened.",
  );
  const evidence = [
    ...measuredFacts,
    derivedRelation,
    ...(historyContext ? [historyContext] : []),
    limitation,
  ];

  return {
    id: getInsightId(latestBundle, economyCategory),
    title:
      scope === "recent_trend"
        ? "Early economy checkpoints may be slipping across recent games"
        : "Early economy checkpoint is worth reviewing",
    scope,
    confidence,
    summary:
      "There is evidence that early economy checkpoints may be affecting when you can safely fight or contest objectives.",
    evidence,
    chain: {
      chainType: "early_economy_checkpoint",
      links: evidence,
      hypothesis: {
        text:
          "Your early economy may be affecting when you can safely contest fights or objectives.",
        confidence,
        wouldStrengthen: [
          "Recent matches repeatedly show 10m or 15m checkpoint gaps.",
          "Those games also show delayed fight impact, low kill participation, or objective setup issues.",
        ],
        wouldWeaken: [
          "The economy gap came from a planned roam, lane swap, support role context, or a winning trade elsewhere.",
          "The game state still gave you strong item timing before key fights.",
        ],
      },
      notToOverclaim: [
        "Economy values do not prove lane was lost.",
        "Timeline values do not explain why economy was low.",
      ],
    },
    suggestedFocus: {
      title: "Stabilize 10m and 15m economy",
      instruction:
        "For the next game, prioritize clean wave/camp collection before taking low-value fights before first item timing.",
      successCheck:
        "Compare your 10m and 15m CS/gold checkpoints after the game.",
    },
  };
}

export function buildCoachingInsightsFromSignals({
  latestBundle,
  recentBundles,
}: BuildCoachingInsightsParams): CoachingInsight[] {
  const objectiveSetupSignal = getMatchingObjectiveSignal(latestBundle.signals);
  const economyCheckpointSignal = getMatchingEconomyCheckpointSignal(
    latestBundle.signals,
  );
  const insights = [
    objectiveSetupSignal
      ? buildObjectiveSetupInsight(
          latestBundle,
          recentBundles,
          objectiveSetupSignal,
        )
      : null,
    economyCheckpointSignal
      ? buildEconomyCheckpointInsight(
          latestBundle,
          recentBundles,
          economyCheckpointSignal,
        )
      : null,
  ];

  return insights.filter(
    (insight): insight is CoachingInsight => insight !== null,
  );
}
