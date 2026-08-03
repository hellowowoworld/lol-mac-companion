import { describe, expect, it } from "vitest";

import type {
  DetectorContext,
  DetectorObjectiveOutcome,
  DetectorTradeWindow,
} from "../core/detector.types";
import { detectObjectiveTradeConcept } from "./objective-trade.detector";

function createObjective(
  overrides: Partial<DetectorObjectiveOutcome> = {},
): DetectorObjectiveOutcome {
  return {
    timestampSeconds: 1200,
    objectiveType: "dragon",
    resultForPlayerTeam: "lost",
    tradeValue: "unknown",
    contestability: "unknown",
    playerPresence: "unknown",
    evidenceAtomIds: ["objective-1200"],
    ...overrides,
  };
}

function createTradeWindow(
  overrides: Partial<DetectorTradeWindow> = {},
): DetectorTradeWindow {
  return {
    id: "trade-1",
    lostObjective: createObjective(),
    returnTimestampSeconds: 1245,
    returnKind: "tower",
    returnValue: "meaningful",
    evidenceAtomIds: ["trade-return-1245"],
    ...overrides,
  };
}

function createContext(tradeWindows: DetectorTradeWindow[]): DetectorContext {
  return { tradeWindows };
}

describe("detectObjectiveTradeConcept", () => {
  it("forms an objective_trade owner candidate from major objective loss plus meaningful timely return", () => {
    const result = detectObjectiveTradeConcept(
      createContext([createTradeWindow()]),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "objective_trade_with_value",
    );
    expect(result.ownerResolution.primaryOwner).toBe("objective_trade");
  });

  it("does not own plate-only returns", () => {
    const result = detectObjectiveTradeConcept(
      createContext([
        createTradeWindow({
          returnKind: "plate",
          returnValue: "meaningful",
        }),
      ]),
    );

    expect(result.ownerResolution.primaryOwner).toBeNull();
    expect(result.episodes.map((episode) => episode.episodeType)).not.toContain(
      "objective_trade_with_value",
    );
  });

  it("does not own farm-only returns", () => {
    const result = detectObjectiveTradeConcept(
      createContext([
        createTradeWindow({
          returnKind: "farm",
          returnValue: "meaningful",
        }),
      ]),
    );

    expect(result.ownerResolution.primaryOwner).toBeNull();
    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "trade_value_uncertain",
    );
  });

  it("does not own delayed unrelated returns", () => {
    const result = detectObjectiveTradeConcept(
      createContext([
        createTradeWindow({
          returnTimestampSeconds: 1400,
          returnKind: "tower",
          returnValue: "meaningful",
        }),
      ]),
    );

    expect(result.ownerResolution.primaryOwner).toBeNull();
    expect(result.episodes.map((episode) => episode.episodeType)).not.toContain(
      "objective_trade_with_value",
    );
  });

  it("clean meaningful return suppresses blame-oriented interpretation", () => {
    const result = detectObjectiveTradeConcept(
      createContext([createTradeWindow()]),
    );

    expect(
      result.ownerResolution.suppressedConcepts.some(
        (suppressed) => suppressed.conceptId === "objective_setup",
      ),
    ).toBe(true);
  });

  it("does not create negative objective_trade ownership for no-return cases", () => {
    const result = detectObjectiveTradeConcept(
      createContext([
        createTradeWindow({
          returnKind: "unknown",
          returnValue: "none",
          returnTimestampSeconds: undefined,
        }),
      ]),
    );

    expect(result.ownerResolution.primaryOwner).toBeNull();
    expect(result.episodes.map((episode) => episode.episodeType)).not.toContain(
      "objective_trade_with_value",
    );
  });
});
