import { describe, expect, it } from "vitest";

import type { DetectorContext, DetectorStateWindow } from "../core/detector.types";
import { detectPlayBehindConcept } from "./play-behind.detector";

function createBehindWindow(overrides: Partial<DetectorStateWindow> = {}): DetectorStateWindow {
  return {
    id: "behind-window-1",
    kind: "confirmed_behind_state",
    playerState: "behind",
    teamState: "slight_behind",
    startTimestampSeconds: 900,
    endTimestampSeconds: 1500,
    evidenceAtomIds: ["behind-window-1", "player_relative_state"],
    ...overrides,
  };
}

function createContext(stateWindows: DetectorStateWindow[] = []): DetectorContext {
  return { stateWindows };
}

describe("detectPlayBehindConcept", () => {
  it("forms a play_behind candidate when confirmed behind state has later player-linked bleed", () => {
    const result = detectPlayBehindConcept(
      createContext([
        createBehindWindow({
          playerLinkedNegativeEvents: 2,
          noReturnPunishEvents: 2,
        }),
      ]),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "behind_bleed_continued",
    );
    expect(result.ownerResolution.primaryOwner).toBe("play_behind");
  });

  it("emits positive/supportive context for stabilization or trade while behind", () => {
    const result = detectPlayBehindConcept(
      createContext([
        createBehindWindow({
          stabilizationSignals: 1,
          meaningfulTradeSignals: 1,
        }),
      ]),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toEqual(
      expect.arrayContaining(["behind_stabilized", "trade_while_behind_positive"]),
    );
    expect(result.candidates.some((candidate) => candidate.status === "support_only")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("no-calls when no confirmed behind state exists", () => {
    const result = detectPlayBehindConcept(createContext([]));

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "confirmed_state_missing",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("no-calls confirmed behind state with no later windows", () => {
    const result = detectPlayBehindConcept(createContext([createBehindWindow()]));

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "later_window_missing",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("defers when only the initial deficit cause is visible", () => {
    const result = detectPlayBehindConcept(
      createContext([
        createBehindWindow({
          initialDeficitOnly: true,
          sourceConceptId: "early_economy",
        }),
      ]),
    );

    expect(result.candidates.some((candidate) => candidate.handoffTo === "early_economy")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("respects player-linked negative-card gating", () => {
    const result = detectPlayBehindConcept(
      createContext([
        createBehindWindow({
          noReturnPunishEvents: 2,
          playerLinkedNegativeEvents: 0,
        }),
      ]),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "player_link_missing_for_negative_card",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });
});
