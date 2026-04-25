import type { ScoutingResult } from "../../track-a/scouting/scouting.types";

export function mockScoutingLookup(
  name: string,
  tag: string,
  region: string
): ScoutingResult {
  const displayName = name.trim() || "Unknown player";
  const displayTag = tag.trim() || "0000";

  return {
    mostPlayedChampions: ["Jinx", "Lux", "Lee Sin"],
    likelyRoles: ["ADC", "Mid", "Jungle"],
    recentActivity: [
      `${displayName}#${displayTag} searched in ${region}.`,
      "Played 5 matches last week.",
      "Won 3 of 5 matches.",
      "Queued 2 days ago."
    ]
  };
}
