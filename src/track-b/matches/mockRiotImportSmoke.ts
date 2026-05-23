import {
  mockRiotAccount,
  mockRiotMatch,
  mockRiotTimeline,
} from "../../core/providers/riot/riot.mock";
import { collectInitialMatchSignals } from "../coaching/coaching.signals";
import type { MatchAnalysisSignal } from "../coaching/coaching.types";
import type { ImportedMatchSummary } from "../coaching/match-analysis.types";
import type { TimelineAnalysisSummary } from "../coaching/timeline-analysis.types";
import {
  mapRiotMatchToImportedMatchSummary,
  mapRiotTimelineToTimelineAnalysisSummary,
} from "./riot-match.mapper";

export function getMockRiotImportedMatchSummary(): ImportedMatchSummary {
  return mapRiotMatchToImportedMatchSummary(
    mockRiotMatch,
    mockRiotAccount.puuid,
  );
}

export function getMockRiotTimelineSummary(): TimelineAnalysisSummary {
  return mapRiotTimelineToTimelineAnalysisSummary(
    mockRiotTimeline,
    mockRiotMatch.metadata.matchId,
    3,
  );
}

export function getMockRiotImportSignals(): MatchAnalysisSignal[] {
  const mappedMatch = getMockRiotImportedMatchSummary();
  const mappedTimeline = getMockRiotTimelineSummary();

  return collectInitialMatchSignals(mappedMatch, undefined, mappedTimeline);
}
