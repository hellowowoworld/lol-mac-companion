import { describe, expect, it } from "vitest";
import { resetTempoSpec } from "./reset-tempo.spec";

describe("resetTempoSpec", () => {
  it("uses the canonical concept id", () => {
    expect(resetTempoSpec.conceptId).toBe("reset_tempo");
  });

  it("defines the shared implementation boundary shape", () => {
    expect(resetTempoSpec.implementationBoundary).toHaveProperty("v1");
    expect(resetTempoSpec.implementationBoundary).toHaveProperty("v1_5");
    expect(resetTempoSpec.implementationBoundary).toHaveProperty("v2");
    expect(resetTempoSpec.implementationBoundary).toHaveProperty("deferAvoid");
  });

  it("forbids generic reset and wave blame", () => {
    expect(resetTempoSpec.forbiddenClaims).toEqual(
      expect.arrayContaining(["reset better", "you should have recalled here", "bad wave"])
    );
  });

  it("includes low, medium, and high wording templates", () => {
    expect(resetTempoSpec.userFacingWordingTemplates.low).toBeTruthy();
    expect(resetTempoSpec.userFacingWordingTemplates.medium).toBeTruthy();
    expect(resetTempoSpec.userFacingWordingTemplates.high).toBeTruthy();
  });

  it("has no-call reasons, defer targets, and debug fields", () => {
    expect(resetTempoSpec.noCallReasons.length).toBeGreaterThan(0);
    expect(resetTempoSpec.deferTo).toEqual(
      expect.arrayContaining(["objective_setup", "team_sync", "early_economy"])
    );
    expect(resetTempoSpec.debugOnlyFields.length).toBeGreaterThan(0);
  });

  it("requires clean item-event support in V1", () => {
    expect(resetTempoSpec.requiredEvidenceAtoms).toEqual(
      expect.arrayContaining(["item_purchase_timing", "item_purchase_quality"])
    );
    expect(resetTempoSpec.implementationBoundary.v1.join(" ")).toMatch(
      /clean item-event support/i
    );
  });

  it("excludes HP, mana, and public-data recall judgement", () => {
    const searchableSpec = [
      ...resetTempoSpec.excludes,
      ...resetTempoSpec.implementationBoundary.deferAvoid
    ].join(" ");

    expect(searchableSpec).toMatch(/HP or mana|HP\/mana/i);
    expect(searchableSpec).toMatch(/public post-game data/i);
  });

  it("excludes exact recall-here and wave blame", () => {
    const searchableSpec = [
      ...resetTempoSpec.excludes,
      ...resetTempoSpec.implementationBoundary.deferAvoid
    ].join(" ");

    expect(searchableSpec).toMatch(/should have recalled/i);
    expect(searchableSpec).toMatch(/wave-state blame/i);
  });

  it("includes support-only held-gold caution", () => {
    const searchableSpec = [
      ...resetTempoSpec.includes,
      ...resetTempoSpec.implementationBoundary.v1
    ].join(" ");

    expect(searchableSpec).toMatch(/held-gold proxy.*support-only|support-only held-gold proxy/i);
    expect(resetTempoSpec.noCallReasons).toContain("held_gold_untrusted");
  });
});
