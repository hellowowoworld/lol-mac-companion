import { describe, expect, it } from "vitest";

import type { DetectorContext, DetectorSideRotationWindow } from "../core/detector.types";
import { detectSideRotationConcept } from "./side-rotation.detector";

function createWindow(overrides: Partial<DetectorSideRotationWindow> = {}): DetectorSideRotationWindow {
  return {
    id: "side-window-1",
    timestampSeconds: 1500,
    sideAssignmentConfidence: "high",
    positionQuality: "high",
    meaningfulMapEvent: true,
    playerPresence: "absent",
    tradeValue: "none",
    evidenceAtomIds: ["side-window-1", "side_assignment"],
    ...overrides,
  };
}

function createContext(sideRotationWindows: DetectorSideRotationWindow[]): DetectorContext {
  return { sideRotationWindows };
}

describe("detectSideRotationConcept", () => {
  it("forms a side_rotation candidate from clear side assignment, meaningful absence, and no trade", () => {
    const result = detectSideRotationConcept(createContext([createWindow()]));

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "side_absent_no_trade",
    );
    expect(result.ownerResolution.primaryOwner).toBe("side_rotation");
  });

  it("suppresses and hands off when a meaningful trade exists", () => {
    const result = detectSideRotationConcept(
      createContext([createWindow({ tradeValue: "meaningful", tradeReturnKind: "tower" })]),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "legitimate_side_trade",
    );
    expect(result.candidates.some((candidate) => candidate.handoffTo === "objective_trade")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("no-calls side assignment uncertainty", () => {
    const result = detectSideRotationConcept(
      createContext([createWindow({ sideAssignmentConfidence: "low" })]),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "side_assignment_uncertain",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("does not force side_rotation ownership for isolated side death with weak assignment", () => {
    const result = detectSideRotationConcept(
      createContext([
        createWindow({
          sideAssignmentConfidence: "low",
          isolatedSideDeathOnly: true,
          playerPresence: "late",
        }),
      ]),
    );

    expect(result.ownerResolution.primaryOwner).toBeNull();
    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "side_assignment_uncertain",
    );
  });

  it("defers when play_behind is plausible or objective_setup is stronger", () => {
    const playBehind = detectSideRotationConcept(
      createContext([createWindow({ playBehindPlausible: true })]),
    );
    const objectiveSetup = detectSideRotationConcept(
      createContext([createWindow({ objectiveSetupStronger: true })]),
    );

    expect(playBehind.candidates.some((candidate) => candidate.handoffTo === "play_behind")).toBe(
      true,
    );
    expect(
      objectiveSetup.candidates.some((candidate) => candidate.handoffTo === "objective_setup"),
    ).toBe(true);
    expect(playBehind.ownerResolution.primaryOwner).toBeNull();
  });
});
