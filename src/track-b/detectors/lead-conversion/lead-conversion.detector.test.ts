import { describe, expect, it } from "vitest";

import type { DetectorContext, DetectorLeadConversionWindow } from "../core/detector.types";
import { detectLeadConversionConcept } from "./lead-conversion.detector";

function createWindow(
  overrides: Partial<DetectorLeadConversionWindow> = {},
): DetectorLeadConversionWindow {
  return {
    id: "lead-window-1",
    kind: "confirmed_ahead_state",
    aheadStateConfirmed: true,
    playerState: "ahead",
    teamState: "slight_ahead",
    costEpisodeCount: 2,
    playerLinkedNegativeEvents: 2,
    deathAfterLeadWindow: true,
    objectiveLossWhileAhead: true,
    evidenceAtomIds: ["lead-window-1", "ahead_state_window"],
    ...overrides,
  };
}

function createContext(leadConversionWindows: DetectorLeadConversionWindow[]): DetectorContext {
  return { leadConversionWindows };
}

describe("detectLeadConversionConcept", () => {
  it("forms a lead_conversion candidate from confirmed ahead state plus two aligned cost episodes", () => {
    const result = detectLeadConversionConcept(createContext([createWindow()]));

    expect(result.episodes.map((episode) => episode.episodeType)).toEqual(
      expect.arrayContaining([
        "lead_state_at_checkpoint",
        "lead_lost_after_swing",
        "death_after_lead_window",
        "objective_loss_while_ahead",
      ]),
    );
    expect(result.ownerResolution.primaryOwner).toBe("lead_conversion");
  });

  it("does not own one isolated swing by default", () => {
    const result = detectLeadConversionConcept(
      createContext([
        createWindow({
          costEpisodeCount: 1,
          playerLinkedNegativeEvents: 1,
          isolatedSwingOnly: true,
          deathAfterLeadWindow: false,
          objectiveLossWhileAhead: false,
        }),
      ]),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain("isolated_swing_only");
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("defers explicit shutdown-central cases toward shutdown_handling", () => {
    const result = detectLeadConversionConcept(
      createContext([createWindow({ shutdownCentral: true, shutdownSwing: true })]),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "shutdown_swing_as_tag",
    );
    expect(result.candidates.some((candidate) => candidate.handoffTo === "shutdown_handling")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("defers a single dominant setup failure toward objective_setup", () => {
    const result = detectLeadConversionConcept(
      createContext([createWindow({ objectiveSetupDominant: true })]),
    );

    expect(result.candidates.some((candidate) => candidate.handoffTo === "objective_setup")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("suppresses blame-oriented lead_conversion when a real positive trade exists", () => {
    const result = detectLeadConversionConcept(
      createContext([createWindow({ positiveTrade: true })]),
    );

    expect(result.candidates.some((candidate) => candidate.suppressedBy === "objective_trade")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("blocks negative ownership without a player-linked component", () => {
    const result = detectLeadConversionConcept(
      createContext([createWindow({ playerLinkedNegativeEvents: 0 })]),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "player_link_missing_for_negative_card",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });
});
