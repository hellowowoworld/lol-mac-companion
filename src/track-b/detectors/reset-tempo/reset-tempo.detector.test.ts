import { describe, expect, it } from "vitest";

import type { DetectorContext, DetectorItemTimingWindow } from "../core/detector.types";
import { detectResetTempoConcept } from "./reset-tempo.detector";

function createItemWindow(
  overrides: Partial<DetectorItemTimingWindow> = {},
): DetectorItemTimingWindow {
  return {
    id: "reset-window-1",
    windowKind: "late_reset_missed_window",
    itemEventQuality: "clean",
    purchaseTimestampSeconds: 1120,
    windowTimestampSeconds: 1080,
    evidenceAtomIds: ["reset-window-1", "item_event_clean"],
    ...overrides,
  };
}

function createContext(itemTimingWindows: DetectorItemTimingWindow[]): DetectorContext {
  return { itemTimingWindows };
}

describe("detectResetTempoConcept", () => {
  it("forms a reset_tempo candidate from clean item timing plus late window", () => {
    const result = detectResetTempoConcept(createContext([createItemWindow()]));

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "late_reset_missed_window",
    );
    expect(result.ownerResolution.primaryOwner).toBe("reset_tempo");
  });

  it("forms purchase-after-lost-window candidate when evidence is clean", () => {
    const result = detectResetTempoConcept(
      createContext([
        createItemWindow({
          windowKind: "purchase_after_lost_objective",
          purchaseTimestampSeconds: 1260,
          windowTimestampSeconds: 1210,
        }),
      ]),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "purchase_after_lost_objective",
    );
    expect(result.ownerResolution.primaryOwner).toBe("reset_tempo");
  });

  it("forms near-even CS but gold/item lag candidate with clean timing support", () => {
    const result = detectResetTempoConcept(
      createContext([
        createItemWindow({
          windowKind: "near_even_cs_but_gold_lag",
          csNearEven: true,
          goldOrItemLag: true,
        }),
      ]),
    );

    expect(result.episodes.map((episode) => episode.episodeType)).toContain(
      "near_even_cs_but_gold_lag",
    );
    expect(result.ownerResolution.primaryOwner).toBe("reset_tempo");
  });

  it("no-calls missing or anomalous item events", () => {
    const missing = detectResetTempoConcept(
      createContext([createItemWindow({ itemEventQuality: "missing" })]),
    );
    const anomalous = detectResetTempoConcept(
      createContext([createItemWindow({ itemEventQuality: "anomalous" })]),
    );

    expect(missing.noCalls.map((noCall) => noCall.reason)).toContain("item_event_missing");
    expect(anomalous.noCalls.map((noCall) => noCall.reason)).toContain(
      "item_event_anomaly",
    );
    expect(missing.ownerResolution.primaryOwner).toBeNull();
    expect(anomalous.ownerResolution.primaryOwner).toBeNull();
  });

  it("defers broader low-generation story to early_economy", () => {
    const result = detectResetTempoConcept(
      createContext([createItemWindow({ lowGenerationPrimary: true })]),
    );

    expect(result.candidates.some((candidate) => candidate.handoffTo === "early_economy")).toBe(
      true,
    );
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });

  it("does not own pure untrusted held-gold inference", () => {
    const result = detectResetTempoConcept(
      createContext([
        createItemWindow({
          windowKind: "large_held_gold_before_fight",
          itemEventQuality: "untrusted",
          heldGoldTrusted: false,
        }),
      ]),
    );

    expect(result.noCalls.map((noCall) => noCall.reason)).toContain("held_gold_untrusted");
    expect(result.ownerResolution.primaryOwner).toBeNull();
  });
});
