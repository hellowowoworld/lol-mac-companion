import { describe, expect, it } from "vitest";

import type { DetectorContext, DetectorFightSelectionWindow } from "../core/detector.types";
import { detectFightSelectionConcept } from "./fight-selection.detector";

function createWindow(
  overrides: Partial<DetectorFightSelectionWindow> = {},
): DetectorFightSelectionWindow {
  return {
    id: "fight-window-1",
    timestampSeconds: 1320,
    fightKind: "objective",
    joinability: "joinable",
    playerPresence: "absent",
    evidenceAtomIds: ["fight-window-1", "meaningful_fight_context"],
    ...overrides,
  };
}

function createContext(fightSelectionWindows: DetectorFightSelectionWindow[]): DetectorContext {
  return { fightSelectionWindows };
}

describe("detectFightSelectionConcept", () => {
  it("forms a fight_selection candidate for objective fight absence", () => {
    const result = detectFightSelectionConcept(createContext([createWindow()]));

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "objective_fight_absence",
    );
    expect(result.ownerResolution.primaryOwner).toBe("fight_selection");
  });

  it("forms a candidate for obvious late arrival to structure fight", () => {
    const result = detectFightSelectionConcept(
      createContext([
        createWindow({
          fightKind: "structure_defense",
          playerPresence: "late",
        }),
      ]),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "late_rotation_to_fight",
    );
    expect(result.ownerResolution.primaryOwner).toBe("fight_selection");
  });

  it("does not own low-KP-only evidence", () => {
    const result = detectFightSelectionConcept(
      createContext([createWindow({ lowKpOnly: true })]),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain("low_kp_only");
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("no-calls unknown joinability", () => {
    const result = detectFightSelectionConcept(
      createContext([createWindow({ joinability: "unknown" })]),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "fight_joinability_unknown",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("defers when side assignment is stronger", () => {
    const result = detectFightSelectionConcept(
      createContext([createWindow({ sideAssignmentStronger: true })]),
    );

    expect(result.candidates.some((candidate) => candidate.handoffTo === "side_rotation")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("no-calls player-arrived-on-time execution-heavy fights", () => {
    const result = detectFightSelectionConcept(
      createContext([
        createWindow({
          playerPresence: "present",
          executionHeavy: true,
        }),
      ]),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "bad_fight_no_call",
    );
    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "fight_execution_ambiguous",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });
});
