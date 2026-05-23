import type {
  RiotPlatformRoute,
  RiotRegionalRoute,
} from "./riot.config";
import {
  getConfiguredRiotApiKey,
  getRegionalRouteForPlatform,
} from "./riot.config";
import type {
  RiotAccountDto,
  RiotMatchDto,
  RiotMatchListResponse,
  RiotTimelineDto,
} from "./riot-api.types";

type ResolveRiotAccountParams = {
  gameName: string;
  tagLine: string;
  regionalRoute: RiotRegionalRoute;
};

type FetchRecentMatchIdsParams = {
  puuid: string;
  regionalRoute: RiotRegionalRoute;
  count?: number;
};

type FetchRiotMatchParams = {
  matchId: string;
  regionalRoute: RiotRegionalRoute;
};

type FetchRiotTimelineParams = {
  matchId: string;
  regionalRoute: RiotRegionalRoute;
};

type FetchRiotMatchBundleParams = {
  matchId: string;
  regionalRoute: RiotRegionalRoute;
};

type FetchLatestMatchIdForRiotIdParams = {
  gameName: string;
  tagLine: string;
  platformRoute: RiotPlatformRoute;
};

type FetchLatestMatchBundleForRiotIdParams = {
  gameName: string;
  tagLine: string;
  platformRoute: RiotPlatformRoute;
};

type FetchLatestMatchBundleForRiotIdResult = {
  account: RiotAccountDto;
  matchId: string | null;
  match?: RiotMatchDto;
  timeline?: RiotTimelineDto;
};

type FetchRiotMatchBundleResult = {
  matchId: string;
  match: RiotMatchDto;
  timeline?: RiotTimelineDto;
};

const MISSING_RIOT_API_KEY_MESSAGE =
  "Missing Riot API key. Set VITE_RIOT_API_KEY in .env.local for local dev.";

function getRequiredRiotApiKey(): string {
  const apiKey = getConfiguredRiotApiKey();
  if (!apiKey) {
    throw new Error(MISSING_RIOT_API_KEY_MESSAGE);
  }

  return apiKey;
}

function getRegionalApiBaseUrl(regionalRoute: RiotRegionalRoute): string {
  return `https://${regionalRoute}.api.riotgames.com`;
}

async function fetchRiotJson<TResponse>(
  url: string,
  endpointContext: string,
): Promise<TResponse> {
  // VITE_ environment values are bundled into frontend/Tauri builds. This is
  // suitable for local dev proof-of-concept only, not production secrets.
  const apiKey = getRequiredRiotApiKey();
  const response = await fetch(url, {
    headers: {
      "X-Riot-Token": apiKey,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Riot API request failed for ${endpointContext}. Status: ${response.status}.`,
    );
  }

  return (await response.json()) as TResponse;
}

export async function resolveRiotAccount(
  params: ResolveRiotAccountParams,
): Promise<RiotAccountDto> {
  const encodedGameName = encodeURIComponent(params.gameName);
  const encodedTagLine = encodeURIComponent(params.tagLine);
  const url = `${getRegionalApiBaseUrl(
    params.regionalRoute,
  )}/riot/account/v1/accounts/by-riot-id/${encodedGameName}/${encodedTagLine}`;

  return fetchRiotJson<RiotAccountDto>(url, "resolve Riot account");
}

export async function fetchRecentMatchIds(
  params: FetchRecentMatchIdsParams,
): Promise<RiotMatchListResponse> {
  const count = params.count ?? 5;
  const encodedPuuid = encodeURIComponent(params.puuid);
  const url = `${getRegionalApiBaseUrl(
    params.regionalRoute,
  )}/lol/match/v5/matches/by-puuid/${encodedPuuid}/ids?start=0&count=${count}`;

  return fetchRiotJson<RiotMatchListResponse>(url, "fetch recent match IDs");
}

export async function fetchRiotMatch(
  params: FetchRiotMatchParams,
): Promise<RiotMatchDto> {
  const encodedMatchId = encodeURIComponent(params.matchId);
  const url = `${getRegionalApiBaseUrl(
    params.regionalRoute,
  )}/lol/match/v5/matches/${encodedMatchId}`;

  return fetchRiotJson<RiotMatchDto>(url, "fetch Riot match");
}

export async function fetchRiotTimeline(
  params: FetchRiotTimelineParams,
): Promise<RiotTimelineDto> {
  const encodedMatchId = encodeURIComponent(params.matchId);
  const url = `${getRegionalApiBaseUrl(
    params.regionalRoute,
  )}/lol/match/v5/matches/${encodedMatchId}/timeline`;

  return fetchRiotJson<RiotTimelineDto>(url, "fetch Riot timeline");
}

export async function fetchRiotMatchBundle(
  params: FetchRiotMatchBundleParams,
): Promise<FetchRiotMatchBundleResult> {
  const match = await fetchRiotMatch(params);
  let timeline: RiotTimelineDto | undefined;

  try {
    timeline = await fetchRiotTimeline(params);
  } catch {
    timeline = undefined;
  }

  return {
    matchId: params.matchId,
    match,
    timeline,
  };
}

export async function fetchLatestMatchIdForRiotId(
  params: FetchLatestMatchIdForRiotIdParams,
): Promise<string | null> {
  const regionalRoute = getRegionalRouteForPlatform(params.platformRoute);
  const account = await resolveRiotAccount({
    gameName: params.gameName,
    tagLine: params.tagLine,
    regionalRoute,
  });
  const matchIds = await fetchRecentMatchIds({
    puuid: account.puuid,
    regionalRoute,
    count: 1,
  });

  return matchIds[0] ?? null;
}

export async function fetchLatestMatchBundleForRiotId(
  params: FetchLatestMatchBundleForRiotIdParams,
): Promise<FetchLatestMatchBundleForRiotIdResult> {
  const regionalRoute = getRegionalRouteForPlatform(params.platformRoute);
  const account = await resolveRiotAccount({
    gameName: params.gameName,
    tagLine: params.tagLine,
    regionalRoute,
  });
  const matchIds = await fetchRecentMatchIds({
    puuid: account.puuid,
    regionalRoute,
    count: 1,
  });
  const matchId = matchIds[0] ?? null;

  if (!matchId) {
    return { account, matchId: null };
  }

  const matchBundle = await fetchRiotMatchBundle({ matchId, regionalRoute });

  return {
    account,
    matchId,
    match: matchBundle.match,
    timeline: matchBundle.timeline,
  };
}
