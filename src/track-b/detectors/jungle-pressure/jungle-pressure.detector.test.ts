import { describe, expect, it } from "vitest";

import type { DetectorContext, DetectorJunglePressureEvent } from "../core/detector.types";
import { detectJunglePressureConcept } from "./jungle-pressure.detector";

function createEvent(overrides: Partial<DetectorJunglePressureEvent> = {}): DetectorJunglePressureEvent {
  return {
    id: "jungle-event-1",
    timestampSeconds: 480,
    explicitJungleLink: true,
    laneOrEarlyMapRelevant: true,
    materialConsequence: true,
    evidenceAtomIds: ["jungle-event-1", "explicit_jungle_involvement"],
    ...overrides,
  };
}

function createContext(junglePressureEvents: DetectorJunglePressureEvent[]): DetectorContext {
  return { junglePressureEvents };
}

describe("detectJunglePressureConcept", () => {
  it("forms a jungle_pressure candidate from explicit jungle-linked punish with visible consequence", () => {
    const result = detectJunglePressureConcept(createContext([createEvent()]));

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "jungle_linked_death",
    );
    expect(result.ownerResolution.primaryOwner).toBe("jungle_pressure");
  });

  it("does not own proximity-only inference", () => {
    const result = detectJunglePressureConcept(
      createContext([createEvent({ proximityOnly: true, explicitJungleLink: false })]),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "proximity_only_inference",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("no-calls support-roam or broad skirmish ambiguity", () => {
    const supportRoam = detectJunglePressureConcept(
      createContext([createEvent({ supportRoamAmbiguity: true })]),
    );
    const broadSkirmish = detectJunglePressureConcept(
      createContext([createEvent({ broadSkirmishAmbiguity: true })]),
    );

    expect(supportRoam.noCalls.map((noCall) => noCall.reason)).toContain(
      "support_roam_ambiguity",
    );
    expect(broadSkirmish.noCalls.map((noCall) => noCall.reason)).toContain(
      "teamfight_positioning_requires_replay",
    );
  });

  it("no-calls when no explicit jungle link exists", () => {
    const result = detectJunglePressureConcept(
      createContext([createEvent({ explicitJungleLink: false })]),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain(
      "jungle_link_evidence_missing",
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("strengthens repeated explicit jungle-linked punish", () => {
    const result = detectJunglePressureConcept(
      createContext([createEvent({ repeatedExplicitCount: 2 })]),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "repeated_jungle_linked_deaths",
    );
    expect(result.ownerResolution.primaryOwner).toBe("jungle_pressure");
  });
});
