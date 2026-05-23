import type { RiotPlatformRoute } from "../../core/providers/riot/riot.config";
import { fetchLatestMatchBundleForRiotId } from "../../core/providers/riot/riot.provider";
import { collectInitialMatchSignals } from "../coaching/coaching.signals";
import type { MatchAnalysisSignal } from "../coaching/coaching.types";
import type { ImportedMatchSummary } from "../coaching/match-analysis.types";
import type { TimelineAnalysisSummary } from "../coaching/timeline-analysis.types";
import { buildAvailablePersonalBenchmarks } from "./match-benchmarks";
import {
  mapRiotMatchToImportedMatchSummary,
  mapRiotTimelineToTimelineAnalysisSummary,
} from "./riot-match.mapper";
import { prependImportedMatchBundle } from "./match-import.storage";

export type ImportedMatchSignalBundle = {
  accountRiotId: string;
  matchId: string | null;
  match?: ImportedMatchSummary;
  timeline?: TimelineAnalysisSummary;
  signals: MatchAnalysisSignal[];
  timelineFetched: boolean;
};

type ImportLatestMatchSignalBundleForRiotIdParams = {
  gameName: string;
  tagLine: string;
  platformRoute: RiotPlatformRoute;
};

function getAccountRiotId(gameName: string, tagLine: string): string {
  return `${gameName}#${tagLine}`;
}

function getPlayerParticipantId(
  participantPuuids: string[],
  playerPuuid: string,
): number | null {
  const participantIndex = participantPuuids.findIndex(
    (participantPuuid) => participantPuuid === playerPuuid,
  );

  return participantIndex >= 0 ? participantIndex + 1 : null;
}

export async function importLatestMatchSignalBundleForRiotId(
  params: ImportLatestMatchSignalBundleForRiotIdParams,
): Promise<ImportedMatchSignalBundle> {
  const latestMatchBundle = await fetchLatestMatchBundleForRiotId(params);
  const accountRiotId = getAccountRiotId(
    latestMatchBundle.account.gameName,
    latestMatchBundle.account.tagLine,
  );

  if (!latestMatchBundle.matchId || !latestMatchBundle.match) {
    return {
      accountRiotId,
      matchId: null,
      signals: [],
      timelineFetched: false,
    };
  }

  const match = mapRiotMatchToImportedMatchSummary(
    latestMatchBundle.match,
    latestMatchBundle.account.puuid,
  );
  const playerParticipantId = getPlayerParticipantId(
    latestMatchBundle.match.metadata.participants,
    latestMatchBundle.account.puuid,
  );
  const timeline =
    latestMatchBundle.timeline && playerParticipantId
      ? mapRiotTimelineToTimelineAnalysisSummary(
          latestMatchBundle.timeline,
          latestMatchBundle.matchId,
          playerParticipantId,
        )
      : undefined;
  const benchmarks = buildAvailablePersonalBenchmarks(match);
  const signals = timeline
    ? collectInitialMatchSignals(match, benchmarks, timeline)
    : collectInitialMatchSignals(match, benchmarks);

  const importedMatchSignalBundle = {
    accountRiotId,
    matchId: latestMatchBundle.matchId,
    match,
    timeline,
    signals,
    timelineFetched: Boolean(latestMatchBundle.timeline),
  };

  prependImportedMatchBundle(importedMatchSignalBundle);

  return importedMatchSignalBundle;
}
