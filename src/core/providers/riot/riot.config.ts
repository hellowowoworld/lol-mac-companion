export type RiotPlatformRoute =
  | "na1"
  | "euw1"
  | "eun1"
  | "kr"
  | "br1"
  | "la1"
  | "la2"
  | "oc1"
  | "tr1"
  | "ru"
  | "jp1";

export type RiotRegionalRoute = "americas" | "europe" | "asia" | "sea";

export const RIOT_API_KEY_ENV_NAME = "VITE_RIOT_API_KEY";

export function getRegionalRouteForPlatform(
  platform: RiotPlatformRoute,
): RiotRegionalRoute {
  switch (platform) {
    case "na1":
    case "br1":
    case "la1":
    case "la2":
    case "oc1":
      return "americas";

    case "euw1":
    case "eun1":
    case "tr1":
    case "ru":
      return "europe";

    case "kr":
    case "jp1":
      return "asia";

    default: {
      const unreachablePlatform: never = platform;
      return unreachablePlatform;
    }
  }
}

export function getConfiguredRiotApiKey(): string | null {
  const configuredKey = import.meta.env[RIOT_API_KEY_ENV_NAME];
  return typeof configuredKey === "string" && configuredKey.trim()
    ? configuredKey
    : null;
}
