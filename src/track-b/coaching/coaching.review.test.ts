import { describe, expect, it } from "vitest";

import { buildDeterministicCoachingReview } from "./coaching.review";
import { coachingPlaybook } from "./coaching.playbook";
import type { CoachingSignalCategory, MatchAnalysisSignal } from "./coaching.types";

function createSignal(
  overrides: Partial<MatchAnalysisSignal> & {
    category: CoachingSignalCategory;
    title: string;
  },
): MatchAnalysisSignal {
  return {
    category: overrides.category,
    title: overrides.title,
    summary: overrides.summary ?? `${overrides.title} summary`,
    evidence: overrides.evidence ?? [
      {
        source: "match_data",
        label: "Fixture evidence",
        detail: "Fixture detail.",
      },
    ],
    confidence: overrides.confidence ?? "medium",
    severity: overrides.severity ?? "minor",
    dataLimitations: overrides.dataLimitations,
  };
}

describe("buildDeterministicCoachingReview", () => {
  it("returns null when signals is empty", () => {
    expect(
      buildDeterministicCoachingReview({
        matchId: "NA1_0",
        signals: [],
      }),
    ).toBeNull();
  });

  it("chooses the strongest signal by severity first", () => {
    const minorSignal = createSignal({
      category: "farming_gold",
      title: "Minor economy signal",
      severity: "minor",
      confidence: "high",
    });
    const majorSignal = createSignal({
      category: "objective_setup",
      title: "Major objective signal",
      severity: "major",
      confidence: "low",
    });

    const review = buildDeterministicCoachingReview({
      signals: [minorSignal, majorSignal],
    });

    expect(review?.detectedPattern).toBe(majorSignal);
  });

  it("chooses higher confidence when severity ties", () => {
    const mediumConfidenceSignal = createSignal({
      category: "deaths_caught",
      title: "Medium confidence signal",
      severity: "moderate",
      confidence: "medium",
    });
    const highConfidenceSignal = createSignal({
      category: "teamfighting",
      title: "High confidence signal",
      severity: "moderate",
      confidence: "high",
    });

    const review = buildDeterministicCoachingReview({
      signals: [mediumConfidenceSignal, highConfidenceSignal],
    });

    expect(review?.detectedPattern).toBe(highConfidenceSignal);
  });

  it("preserves input order when severity and confidence tie", () => {
    const firstSignal = createSignal({
      category: "map_awareness",
      title: "First tied signal",
      severity: "minor",
      confidence: "low",
    });
    const secondSignal = createSignal({
      category: "positioning",
      title: "Second tied signal",
      severity: "minor",
      confidence: "low",
    });

    const review = buildDeterministicCoachingReview({
      signals: [firstSignal, secondSignal],
    });

    expect(review?.detectedPattern).toBe(firstSignal);
  });

  it("derives objective setup next-game focus from the playbook", () => {
    const signal = createSignal({
      category: "objective_setup",
      title: "Objective setup signal",
    });

    const review = buildDeterministicCoachingReview({
      signals: [signal],
    });

    expect(review?.nextGameFocus).toEqual({
      title: coachingPlaybook.objective_setup.focusTitle,
      instruction: coachingPlaybook.objective_setup.instruction,
      duration: "next_game",
      successCheck: coachingPlaybook.objective_setup.successCheck,
    });
  });

  it("derives farming and gold next-game focus from the playbook", () => {
    const signal = createSignal({
      category: "farming_gold",
      title: "Economy signal",
      severity: "major",
    });

    const review = buildDeterministicCoachingReview({
      signals: [signal],
    });

    expect(review?.nextGameFocus).toEqual({
      title: coachingPlaybook.farming_gold.focusTitle,
      instruction: coachingPlaybook.farming_gold.instruction,
      duration: "next_3_games",
      successCheck: coachingPlaybook.farming_gold.successCheck,
    });
  });

  it("includes data limitations, playbook forbidden claims, and generic overclaim limits", () => {
    const signal = createSignal({
      category: "farming_gold",
      title: "Economy signal",
      dataLimitations: ["Fixture data limitation."],
    });

    const review = buildDeterministicCoachingReview({
      signals: [signal],
    });

    expect(review?.whatNotToOverclaim).toContain("Fixture data limitation.");
    expect(review?.whatNotToOverclaim).toEqual(
      expect.arrayContaining(coachingPlaybook.farming_gold.forbiddenClaims),
    );
    expect(review?.whatNotToOverclaim).toContain(
      "This review is generated from match/timeline data, not full replay understanding.",
    );
    expect(review?.whatNotToOverclaim).toContain(
      "It cannot infer intent, team comms, hidden information, or exact decision quality.",
    );
  });

  it("uses a real ISO createdAt timestamp, not the Unix epoch sentinel", () => {
    const review = buildDeterministicCoachingReview({
      signals: [
        createSignal({
          category: "deaths_caught",
          title: "Deaths signal",
        }),
      ],
    });

    expect(review?.createdAt).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
    );
    expect(review?.createdAt).not.toBe("1970-01-01T00:00:00.000Z");
    expect(Number.isNaN(Date.parse(review?.createdAt ?? ""))).toBe(false);
  });
});
