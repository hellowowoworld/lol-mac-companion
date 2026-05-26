import type { RiotPlatformRoute } from "../../core/providers/riot/riot.config";
import { getRegionalRouteForPlatform } from "../../core/providers/riot/riot.config";
import type {
  RiotMatchDto,
  RiotTimelineDto,
} from "../../core/providers/riot/riot-api.types";
import {
  fetchLatestMatchBundleForRiotId,
  fetchRecentMatchIds,
  fetchRiotMatchBundle,
  resolveRiotAccount,
} from "../../core/providers/riot/riot.provider";
import { collectInitialMatchSignals } from "../coaching/coaching.signals";
import type { MatchAnalysisSignal } from "../coaching/coaching.types";
import type { ImportedMatchSummary } from "../coaching/match-analysis.types";
import type { TimelineAnalysisSummary } from "../coaching/timeline-analysis.types";
import {
  buildAvailablePersonalBenchmarks,
  buildAvailableTimelineCheckpointBenchmarks,
} from "./match-benchmarks";
import {
  mapRiotMatchToImportedMatchSummary,
  mapRiotTimelineToTimelineAnalysisSummary,
} from "./riot-match.mapper";
import {
  loadImportedMatchBundles,
  prependImportedMatchBundle,
} from "./match-import.storage";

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

type ImportRecentMatchSignalBundlesForRiotIdParams =
  ImportLatestMatchSignalBundleForRiotIdParams & {
    count?: number;
  };

export type ImportRecentMatchSignalBundlesResult = {
  accountRiotId: string;
  requestedCount: number;
  importedCount: number;
  skippedCount: number;
  failedCount: number;
  bundles: ImportedMatchSignalBundle[];
  errors: string[];
};

type BuildImportedMatchSignalBundleParams = {
  accountRiotId: string;
  playerPuuid: string;
  matchId: string;
  matchDto: RiotMatchDto;
  timelineDto?: RiotTimelineDto;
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

function buildImportedMatchSignalBundle(
  params: BuildImportedMatchSignalBundleParams,
): ImportedMatchSignalBundle {
  const match = mapRiotMatchToImportedMatchSummary(
    params.matchDto,
    params.playerPuuid,
  );
  const playerParticipantId = getPlayerParticipantId(
    params.matchDto.metadata.participants,
    params.playerPuuid,
  );
  const timeline =
    params.timelineDto && playerParticipantId
      ? mapRiotTimelineToTimelineAnalysisSummary(
          params.timelineDto,
          params.matchId,
          playerParticipantId,
        )
      : undefined;
  const benchmarks = [
    ...buildAvailablePersonalBenchmarks(match),
    ...buildAvailableTimelineCheckpointBenchmarks(match),
  ];
  const signals = timeline
    ? collectInitialMatchSignals(match, benchmarks, timeline)
    : collectInitialMatchSignals(match, benchmarks);

  return {
    accountRiotId: params.accountRiotId,
    matchId: params.matchId,
    match,
    timeline,
    signals,
    timelineFetched: Boolean(params.timelineDto),
  };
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

  const importedMatchSignalBundle = buildImportedMatchSignalBundle({
    accountRiotId,
    matchId: latestMatchBundle.matchId,
    matchDto: latestMatchBundle.match,
    playerPuuid: latestMatchBundle.account.puuid,
    timelineDto: latestMatchBundle.timeline,
  });

  prependImportedMatchBundle(importedMatchSignalBundle);

  return importedMatchSignalBundle;
}

export async function importRecentMatchSignalBundlesForRiotId(
  params: ImportRecentMatchSignalBundlesForRiotIdParams,
): Promise<ImportRecentMatchSignalBundlesResult> {
  const requestedCount = params.count ?? 10;
  const regionalRoute = getRegionalRouteForPlatform(params.platformRoute);
  const account = await resolveRiotAccount({
    gameName: params.gameName,
    tagLine: params.tagLine,
    regionalRoute,
  });
  const accountRiotId = getAccountRiotId(account.gameName, account.tagLine);
  const matchIds = await fetchRecentMatchIds({
    puuid: account.puuid,
    regionalRoute,
    count: requestedCount,
  });
  const storedMatchIds = new Set(
    loadImportedMatchBundles()
      .map((bundle) => bundle.matchId)
      .filter((matchId): matchId is string => Boolean(matchId)),
  );
  const importedBundles: ImportedMatchSignalBundle[] = [];
  const errors: string[] = [];
  let skippedCount = 0;
  let failedCount = 0;

  for (const matchId of matchIds) {
    if (storedMatchIds.has(matchId)) {
      skippedCount += 1;
      continue;
    }

    try {
      const matchBundle = await fetchRiotMatchBundle({
        matchId,
        regionalRoute,
      });
      const importedBundle = buildImportedMatchSignalBundle({
        accountRiotId,
        matchId: matchBundle.matchId,
        matchDto: matchBundle.match,
        playerPuuid: account.puuid,
        timelineDto: matchBundle.timeline,
      });

      prependImportedMatchBundle(importedBundle);
      storedMatchIds.add(matchId);
      importedBundles.push(importedBundle);
    } catch (error) {
      failedCount += 1;
      errors.push(
        error instanceof Error
          ? `${matchId}: ${error.message}`
          : `${matchId}: Unknown import failure.`,
      );
    }
  }

  return {
    accountRiotId,
    requestedCount,
    importedCount: importedBundles.length,
    skippedCount,
    failedCount,
    bundles: importedBundles,
    errors,
  };
}
