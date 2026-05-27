import type { RiotPlatformRoute } from "./riot.config";

const RIOT_PROFILE_STORAGE_KEY = "lol-mac-companion.riot.profile.v1";
const supportedPlatformRoutes = new Set<RiotPlatformRoute>([
  "na1",
  "euw1",
  "eun1",
  "kr",
  "br1",
  "la1",
  "la2",
  "oc1",
  "tr1",
  "ru",
  "jp1",
]);

export type RiotProfile = {
  gameName: string;
  tagLine: string;
  platformRoute: RiotPlatformRoute;
  updatedAt: string;
};

type RiotProfileInput = Omit<RiotProfile, "updatedAt">;

function getLocalStorage(): Storage | null {
  try {
    if (typeof localStorage === "undefined") {
      return null;
    }

    return localStorage;
  } catch {
    return null;
  }
}

function isRiotProfile(value: unknown): value is RiotProfile {
  if (!value || typeof value !== "object") {
    return false;
  }

  const profile = value as Partial<RiotProfile>;

  return (
    typeof profile.gameName === "string" &&
    typeof profile.tagLine === "string" &&
    typeof profile.updatedAt === "string" &&
    typeof profile.platformRoute === "string" &&
    supportedPlatformRoutes.has(profile.platformRoute as RiotPlatformRoute)
  );
}

export function loadRiotProfile(): RiotProfile | null {
  const storage = getLocalStorage();

  if (!storage) {
    return null;
  }

  try {
    const storedProfile = storage.getItem(RIOT_PROFILE_STORAGE_KEY);

    if (!storedProfile) {
      return null;
    }

    const parsedProfile = JSON.parse(storedProfile);
    return isRiotProfile(parsedProfile) ? parsedProfile : null;
  } catch {
    return null;
  }
}

export function saveRiotProfile(profileInput: RiotProfileInput): RiotProfile {
  const profile: RiotProfile = {
    gameName: profileInput.gameName.trim(),
    tagLine: profileInput.tagLine.trim(),
    platformRoute: profileInput.platformRoute,
    updatedAt: new Date().toISOString(),
  };
  const storage = getLocalStorage();

  if (!storage) {
    return profile;
  }

  try {
    storage.setItem(RIOT_PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    return profile;
  }

  return profile;
}

export function clearRiotProfile(): void {
  const storage = getLocalStorage();

  if (!storage) {
    return;
  }

  try {
    storage.removeItem(RIOT_PROFILE_STORAGE_KEY);
  } catch {
    return;
  }
}
