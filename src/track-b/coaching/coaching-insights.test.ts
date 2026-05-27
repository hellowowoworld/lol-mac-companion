import { describe, expect, it } from "vitest";

import { buildCoachingInsightsFromSignals } from "./coaching-insights";
import type {
  CoachingSignalCategory,
  MatchAnalysisSignal,
} from "./coaching.types";
import type { ImportedMatchSignalBundle } from "../matches/match-import.service";

function createSignal(
  category: CoachingSignalCategory,
  title: string,
  overrides: Partial<MatchAnalysisSignal> = {},
): MatchAnalysisSignal {
  return {
    category,
    title,
    summary: overrides.summary ?? `${title} summary`,
    evidence: overrides.evidence ?? [
      {
        source: "timeline",
        label: "Fixture evidence",
        detail: "Fixture measured detail.",
      },
    ],
    confidence: overrides.confidence ?? "medium",
    severity: overrides.severity ?? "moderate",
    dataLimitations: overrides.dataLimitations ?? [
      "Fixture limitation.",
    ],
  };
}

function createObjectiveSignal(
  overrides: Partial<MatchAnalysisSignal> = {},
): MatchAnalysisSignal {
  return createSignal("objective_setup", "Deaths before objective windows", {
    summary:
      "The timeline shows one player death within 90 seconds before an objective window.",
    evidence: [
      {
        source: "timeline",
        label: "Player death before objective window",
        detail:
          "The timeline shows a player death at 900s, 45s before dragon.",
      },
    ],
    dataLimitations: [
      "It does not prove the death caused the objective outcome.",
    ],
    ...overrides,
  });
}

function createEconomyCheckpointSignal(
  overrides: Partial<MatchAnalysisSignal> = {},
): MatchAnalysisSignal {
  return createSignal("farming_gold", "Early economy checkpoint", {
    summary:
      "Timeline checkpoint data showed lower early CS than the cautious fallback threshold.",
    evidence: [
      {
        source: "timeline",
        label: "10m economy checkpoint",
        detail: "At 10m, timeline values were CS: 42, total gold: 3100.",
      },
    ],
    dataLimitations: [
      "Timeline values do not explain why economy was low.",
    ],
    ...overrides,
  });
}

function createBundle(
  matchId: string | null,
  signals: MatchAnalysisSignal[],
): ImportedMatchSignalBundle {
  return {
    accountRiotId: "Example#NA1",
    matchId,
    signals,
    timelineFetched: false,
  };
}

describe("buildCoachingInsightsFromSignals", () => {
  it("returns [] when latest bundle has no signals", () => {
    expect(
      buildCoachingInsightsFromSignals({
        latestBundle: createBundle("NA1_1", []),
        recentBundles: [],
      }),
    ).toEqual([]);
  });

  it("creates a single-match objective setup insight", () => {
    const insights = buildCoachingInsightsFromSignals({
      latestBundle: createBundle("NA1_1", [createObjectiveSignal()]),
      recentBundles: [],
    });

    expect(insights).toHaveLength(1);
    expect(insights[0]).toMatchObject({
      scope: "single_match",
      title: expect.stringContaining("Objective setup"),
    });
    expect(insights[0]?.evidence.some((item) => item.kind === "measured_fact"))
      .toBe(true);
    expect(
      insights[0]?.evidence.some((item) => item.kind === "derived_relation"),
    ).toBe(true);
    expect(insights[0]?.chain).toBeDefined();
    expect(insights[0]?.chain?.hypothesis).toBeDefined();
    expect(insights[0]?.suggestedFocus).toBeDefined();
    expect(insights[0]?.chain?.hypothesis.text.toLowerCase()).toContain("may");
    expect(insights[0]?.summary.toLowerCase()).toContain("may");
  });

  it("sets objective setup scope to recent_trend with at least 2 recent matching bundles", () => {
    const insights = buildCoachingInsightsFromSignals({
      latestBundle: createBundle("NA1_3", [createObjectiveSignal()]),
      recentBundles: [
        createBundle("NA1_1", [createObjectiveSignal()]),
        createBundle("NA1_2", [createObjectiveSignal()]),
      ],
    });

    expect(insights[0]?.scope).toBe("recent_trend");
    expect(insights[0]?.title).toContain("recurring");
    expect(
      insights[0]?.evidence.some((item) => item.kind === "history_context"),
    ).toBe(true);
  });

  it("creates a single-match economy checkpoint insight", () => {
    const insights = buildCoachingInsightsFromSignals({
      latestBundle: createBundle("NA1_1", [createEconomyCheckpointSignal()]),
      recentBundles: [],
    });

    expect(insights).toHaveLength(1);
    expect(insights[0]).toMatchObject({
      scope: "single_match",
      title: expect.stringContaining("economy checkpoint"),
    });
    expect(insights[0]?.evidence.some((item) => item.kind === "measured_fact"))
      .toBe(true);
    expect(
      insights[0]?.evidence.some((item) => item.kind === "derived_relation"),
    ).toBe(true);
    expect(insights[0]?.evidence.some((item) => item.kind === "limitation"))
      .toBe(true);
    expect(insights[0]?.suggestedFocus?.title).toContain("10m and 15m");
    expect(insights[0]?.suggestedFocus?.successCheck).toContain("10m and 15m");
  });

  it("sets economy checkpoint scope to recent_trend with repeated history or benchmark evidence", () => {
    const repeatedHistoryInsights = buildCoachingInsightsFromSignals({
      latestBundle: createBundle("NA1_3", [createEconomyCheckpointSignal()]),
      recentBundles: [
        createBundle("NA1_1", [createEconomyCheckpointSignal()]),
        createBundle("NA1_2", [createEconomyCheckpointSignal()]),
      ],
    });
    const benchmarkInsights = buildCoachingInsightsFromSignals({
      latestBundle: createBundle("NA1_4", [
        createEconomyCheckpointSignal({
          evidence: [
            {
              source: "benchmark",
              label: "10m CS checkpoint benchmark",
              detail:
                "Current CS was 42; benchmark average was 60. Benchmark scope: last_10; sample size: 8.",
            },
          ],
        }),
      ]),
      recentBundles: [],
    });

    expect(repeatedHistoryInsights[0]?.scope).toBe("recent_trend");
    expect(benchmarkInsights[0]?.scope).toBe("recent_trend");
    expect(
      benchmarkInsights[0]?.evidence.some(
        (item) => item.kind === "history_context",
      ),
    ).toBe(true);
  });

  it("returns at most 2 insights even if latest bundle has many eligible signals", () => {
    const insights = buildCoachingInsightsFromSignals({
      latestBundle: createBundle("NA1_1", [
        createObjectiveSignal({ title: "Objective setup one" }),
        createObjectiveSignal({ title: "Objective setup two" }),
        createEconomyCheckpointSignal({ title: "Early economy checkpoint one" }),
        createEconomyCheckpointSignal({ title: "Early economy checkpoint two" }),
        createSignal("deaths_caught", "Elevated death count"),
      ]),
      recentBundles: [],
    });

    expect(insights).toHaveLength(2);
  });

  it("does not create generic insights for unsupported categories yet", () => {
    const insights = buildCoachingInsightsFromSignals({
      latestBundle: createBundle("NA1_1", [
        createSignal("deaths_caught", "Elevated death count"),
        createSignal("map_awareness", "Vision score trailed benchmark"),
        createSignal("teamfighting", "Low kill participation data point"),
      ]),
      recentBundles: [],
    });

    expect(insights).toEqual([]);
  });
});
