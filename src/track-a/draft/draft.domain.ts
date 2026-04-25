import type { ChampionPoolEntry, MatchupContext } from "./draft.types";

export interface DraftRecommendation {
  champion: string;
  reason: string;
}

export function getDraftRecommendations(
  pool: ChampionPoolEntry[],
  primaryRole: string,
  secondaryRole: string
): DraftRecommendation[] {
  return [...pool]
    .sort((firstEntry, secondEntry) => {
      const firstScore = getRecommendationScore(firstEntry, primaryRole, secondaryRole);
      const secondScore = getRecommendationScore(secondEntry, primaryRole, secondaryRole);

      if (firstScore !== secondScore) {
        return secondScore - firstScore;
      }

      return firstEntry.championName.localeCompare(secondEntry.championName);
    })
    .slice(0, 3)
    .map((entry) => ({
      champion: entry.championName,
      reason: getRecommendationReason(entry, primaryRole, secondaryRole)
    }));
}

export function getMatchupContext(
  pool: ChampionPoolEntry[],
  primaryRole: string,
  secondaryRole: string
): MatchupContext {
  const hasPool = pool.length > 0;
  const hasPrimaryRoleOptions = pool.some((entry) => entry.role === primaryRole);
  const hasSecondaryRoleOptions = pool.some(
    (entry) => entry.role === secondaryRole
  );

  return {
    laneMatchups: hasPool
      ? "Lane matchup analysis requires ally and enemy picks."
      : "Add champions to your pool to start matchup planning.",
    teamComp: hasPrimaryRoleOptions
      ? "Primary role options are available. Ally picks are needed for composition balance."
      : "Add primary role champions to make composition planning more useful.",
    threats:
      "Threat warnings will appear once enemy champions are selected in the draft inputs.",
    synergies: hasSecondaryRoleOptions
      ? "Secondary role options are available. Synergy notes need multiple ally picks."
      : "Add secondary role champions or ally picks to evaluate synergies."
  };
}

function getRecommendationScore(
  entry: ChampionPoolEntry,
  primaryRole: string,
  secondaryRole: string
) {
  const roleScore =
    entry.role === primaryRole ? 2 : entry.role === secondaryRole ? 1 : 0;

  return entry.rating * 10 + roleScore;
}

function getRecommendationReason(
  entry: ChampionPoolEntry,
  primaryRole: string,
  secondaryRole: string
) {
  if (entry.role === primaryRole) {
    return `Primary role pick with ${entry.rating}/5 comfort.`;
  }

  if (entry.role === secondaryRole) {
    return `Secondary role pick with ${entry.rating}/5 comfort.`;
  }

  return `${entry.role} pool option with ${entry.rating}/5 comfort.`;
}
