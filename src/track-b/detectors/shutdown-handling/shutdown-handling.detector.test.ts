import { describe, expect, it } from "vitest";

import type { DetectorContext, DetectorShutdownEvent } from "../core/detector.types";
import { detectShutdownHandlingConcept } from "./shutdown-handling.detector";

function createShutdownEvent(overrides: Partial<DetectorShutdownEvent> = {}): DetectorShutdownEvent {
  return {
    id: "shutdown-1",
    timestampSeconds: 1500,
    perspective: "player_paid_shutdown",
    explicitShutdownLink: true,
    shutdownBountyGold: 450,
    mapConsequence: "baron_loss",
    evidenceAtomIds: ["shutdown-1", "shutdown_explicit_link"],
    ...overrides,
  };
}

function createContext(shutdownEvents: DetectorShutdownEvent[]): DetectorContext {
  return { shutdownEvents };
}

describe("detectShutdownHandlingConcept", () => {
  it("forms a shutdown_handling candidate from explicit shutdown event plus map consequence", () => {
    const result = detectShutdownHandlingConcept(createContext([createShutdownEvent()]));

    expect(result.episodes.map((episode) => episode.episodeType)).toEqual(
      expect.arrayContaining(["shutdown_death", "shutdown_death_with_map_loss"]),
    );
    expect(result.ownerResolution.primaryOwner).toBe("shutdown_handling");
  });

  it("no-calls aggregate-only or legacy-only bounty evidence", () => {
    const aggregate = detectShutdownHandlingConcept(
      createContext([
        createShutdownEvent({
          aggregateOnly: true,
          explicitShutdownLink: false,
        }),
      ]),
    );
    const legacy = detectShutdownHandlingConcept(
      createContext([
        createShutdownEvent({
          legacyOnly: true,
          explicitShutdownLink: false,
        }),
      ]),
    );

    expect(aggregate.noCalls.map((noCall) => noCall.reason)).toContain(
      "aggregate_bounty_only",
    );
    expect(legacy.noCalls.map((noCall) => noCall.reason)).toContain(
      "bounty_signal_ambiguous",
    );
    expect(aggregate.ownerResolution.primaryOwner).toBeNull();
  });

  it("suppresses ownership when a favourable trade exists", () => {
    const result = detectShutdownHandlingConcept(
      createContext([createShutdownEvent({ favourableTrade: true })]),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "low_consequence_bounty_death",
    );
    expect(result.candidates.some((candidate) => candidate.status === "suppressed")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("no-calls explicit shutdown without consequence or repeated explicit history", () => {
    const result = detectShutdownHandlingConcept(
      createContext([
        createShutdownEvent({
          mapConsequence: "neutral_or_no_clear_consequence",
          repeatedExplicitHistoryCount: 0,
        }),
      ]),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "no_clear_map_consequence",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("defers objective setup stronger scenarios", () => {
    const result = detectShutdownHandlingConcept(
      createContext([createShutdownEvent({ objectiveSetupStronger: true })]),
    );

    expect(result.candidates.some((candidate) => candidate.handoffTo === "objective_setup")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("no-calls ambiguous clustered teamfight without clear swing", () => {
    const result = detectShutdownHandlingConcept(
      createContext([
        createShutdownEvent({
          denseTeamfight: true,
          mapConsequence: "neutral_or_no_clear_consequence",
        }),
      ]),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "teamfight_positioning_requires_replay",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });
});
