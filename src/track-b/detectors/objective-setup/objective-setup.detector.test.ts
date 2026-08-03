import { describe, expect, it } from "vitest";

import type { ImportedMatchSummary } from "../../coaching/match-analysis.types";
import type {
  TimelineAnalysisSummary,
  TimelineDeathEvent,
} from "../../coaching/timeline-analysis.types";
import type { DetectorContext, DetectorObjectiveOutcome } from "../core/detector.types";
import { detectObjectiveSetupConcept } from "./objective-setup.detector";

const baseMatch: ImportedMatchSummary = {
  matchId: "MATCH-1",
  gameDurationSeconds: 2100,
  queueType: "ranked_solo",
  player: {
    championName: "Ahri",
    role: "mid",
    teamSide: "blue",
    result: "loss",
    kills: 3,
    deaths: 5,
    assists: 4,
  },
  participants: [],
};

function createDeath(overrides: Partial<TimelineDeathEvent>): TimelineDeathEvent {
  return {
    timestampSeconds: 600,
    phase: "early",
    victimParticipantId: 1,
    region: "river",
    ...overrides,
  };
}

function createTimeline(deaths: TimelineDeathEvent[] = []): TimelineAnalysisSummary {
  return {
    matchId: "MATCH-1",
    playerParticipantId: 1,
    playerTimeline: {
      participantId: 1,
      deaths,
      objectiveEvents: [],
    },
    allDeathEvents: deaths,
    allObjectiveEvents: [],
  };
}

function createOutcome(
  overrides: Partial<DetectorObjectiveOutcome>,
): DetectorObjectiveOutcome {
  return {
    timestampSeconds: 660,
    objectiveType: "dragon",
    resultForPlayerTeam: "lost",
    tradeValue: "none",
    contestability: "clean_contestable",
    playerPresence: "absent",
    ...overrides,
  };
}

function createContext(overrides: Partial<DetectorContext>): DetectorContext {
  return {
    match: baseMatch,
    timeline: createTimeline(),
    ...overrides,
  };
}

describe("detectObjectiveSetupConcept", () => {
  it("forms an objective setup candidate from pre-objective death plus objective loss", () => {
    const result = detectObjectiveSetupConcept(
      createContext({
        timeline: createTimeline([createDeath({ timestampSeconds: 600 })]),
        objectiveOutcomes: [createOutcome({ timestampSeconds: 660 })],
      }),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toEqual(
      expect.arrayContaining(["pre_objective_death", "objective_lost_after_death"]),
    );
    expect(result.ownerResolution.primaryOwner).toBe("objective_setup");
  });

  it("suppresses or hands off setup blame when meaningful trade exists", () => {
    const result = detectObjectiveSetupConcept(
      createContext({
        timeline: createTimeline([createDeath({ timestampSeconds: 600 })]),
        objectiveOutcomes: [
          createOutcome({
            timestampSeconds: 660,
            tradeValue: "meaningful",
          }),
        ],
      }),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "objective_traded_with_value",
    );
    expect(result.candidates.some((candidate) => candidate.suppressedBy === "objective_trade")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("no-calls ambiguous contestability", () => {
    const result = detectObjectiveSetupConcept(
      createContext({
        objectiveOutcomes: [
          createOutcome({
            contestability: "ambiguous",
          }),
        ],
      }),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "contestability_unknown",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("forms objective_given_no_trade only when clean enough", () => {
    const result = detectObjectiveSetupConcept(
      createContext({
        objectiveOutcomes: [
          createOutcome({
            resultForPlayerTeam: "given",
            tradeValue: "none",
            contestability: "clean_contestable",
            playerPresence: "late",
          }),
        ],
      }),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "objective_given_no_trade",
    );
    expect(result.ownerResolution.primaryOwner).toBe("objective_setup");
  });

  it("does not overclaim presence or absence when evidence is weak", () => {
    const result = detectObjectiveSetupConcept(
      createContext({
        objectiveOutcomes: [
          createOutcome({
            playerPresence: "unknown",
          }),
        ],
      }),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "role_context_uncertain",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("does not include HP or mana readiness overreach in detector output", () => {
    const result = detectObjectiveSetupConcept(
      createContext({
        objectiveOutcomes: [createOutcome({ resultForPlayerTeam: "given" })],
      }),
    );
    const serializedResult = JSON.stringify(result).toLowerCase();

    expect(serializedResult).not.toContain("hp");
    expect(serializedResult).not.toContain("mana");
  });
});
