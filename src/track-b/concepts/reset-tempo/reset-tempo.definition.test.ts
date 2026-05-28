import { describe, expect, it } from "vitest";

import { resetTempoSpec } from "./reset-tempo.definition";

describe("resetTempoSpec", () => {
  it("uses the canonical reset_tempo concept ID", () => {
    expect(resetTempoSpec.conceptId).toBe("reset_tempo");
  });

  it("includes V1 positive episodes", () => {
    expect(resetTempoSpec.v1PositiveEpisodes).toEqual(
      expect.arrayContaining([
        "late_reset_missed_window",
        "purchase_after_lost_objective",
        "near_even_cs_but_gold_lag",
      ]),
    );
  });

  it("requires clean item purchase events and quality", () => {
    expect(resetTempoSpec.hardGates.cleanItemPurchaseEventDataRequired).toBe(true);
    expect(resetTempoSpec.hardGates.cleanItemEventQualityFlagRequired).toBe(true);
  });

  it("no-calls missing/anomalous item data and untrusted held gold", () => {
    expect(resetTempoSpec.noCallReasons).toEqual(
      expect.arrayContaining([
        "item_event_missing",
        "item_event_anomaly",
        "patch_context_mismatch",
        "held_gold_untrusted",
      ]),
    );
  });

  it("forbids reset better and public-data HP/mana readiness claims", () => {
    const forbiddenClaims = resetTempoSpec.forbiddenClaims.join(" ");

    expect(forbiddenClaims).toMatch(/reset better/i);
    expect(forbiddenClaims).toMatch(/HP\/mana readiness claims from public data/i);
  });

  it("lists required stronger owner concepts", () => {
    expect(resetTempoSpec.strongerOwnerConcepts).toEqual(
      expect.arrayContaining([
        "objective_setup",
        "team_sync",
        "lead_conversion",
        "early_economy",
      ]),
    );
  });
});
