import { describe, expect, it } from "vitest";

import type { ConceptDefinition } from "./concept.types";
import { conceptIds } from "./concept.ids";
import { confidenceLevels } from "./confidence";
import { implementationStages } from "./implementation-stages";
import { noCallReasons } from "./no-call-reasons";
import { trendLabels } from "./trend-labels";

describe("shared concept architecture types", () => {
  it("contains the canonical concept IDs", () => {
    expect(conceptIds).toEqual(
      expect.arrayContaining([
        "death_timing",
        "objective_setup",
        "early_economy",
        "reset_tempo",
        "wave_state",
        "lane_stability",
        "jungle_pressure",
        "draft_matchup",
        "vision_fog",
        "side_rotation",
        "fight_selection",
        "objective_trade",
        "play_behind",
        "lead_conversion",
        "shutdown_handling",
        "champion_comfort",
        "teamfight_positioning",
        "focus_adherence",
        "team_sync",
        "prio_pressure",
      ]),
    );
    expect(new Set(conceptIds).size).toBe(conceptIds.length);
  });

  it("contains required trend labels", () => {
    expect(trendLabels).toEqual(
      expect.arrayContaining([
        "single_match",
        "recent_trend",
        "stubborn_issue",
        "improvement_check",
        "connected_issue",
      ]),
    );
  });

  it("contains no_call confidence", () => {
    expect(confidenceLevels).toContain("no_call");
  });

  it("contains implementation stages", () => {
    expect(implementationStages).toEqual(
      expect.arrayContaining(["v1", "v1_5", "v2", "defer_avoid"]),
    );
  });

  it("requires the architecture ConceptDefinition implementation boundary shape", () => {
    const definition: ConceptDefinition = {
      conceptId: "objective_setup",
      displayName: "Objective setup",
      description: "Fixture definition.",
      ownerGrade: true,
      requiresTimeline: true,
      includes: [],
      excludes: [],
      ownerRule: "One owner only.",
      deferTo: ["death_timing"],
      secondaryTagCandidates: ["death_timing"],
      requiredEvidenceAtoms: ["objective_timestamp"],
      supportingEvidenceAtoms: ["objective_result"],
      weakeningEvidenceAtoms: ["trade_value"],
      derivedEpisodeTypes: ["pre_objective_death"],
      relationTemplateIds: ["pre_objective_death_to_missed_setup"],
      noCallReasons: ["stronger_owner_concept"],
      forbiddenClaims: [],
      trendLabels: ["single_match"],
      implementationBoundary: {
        v1: [],
        v1_5: [],
        v2: [],
        deferAvoid: [],
      },
      userFacingWordingTemplates: {
        low: "Low confidence.",
      },
      debugOnlyFields: [],
    };

    expect(definition.implementationBoundary).toEqual({
      v1: [],
      v1_5: [],
      v2: [],
      deferAvoid: [],
    });
  });

  it("contains shared global and concept-family no-call reasons", () => {
    expect(noCallReasons).toEqual(
      expect.arrayContaining([
        "stronger_owner_concept",
        "sample_too_small",
        "timeline_quality_low",
        "patch_context_mismatch",
        "role_context_uncertain",
        "contestability_unknown",
        "trade_value_uncertain",
        "lane_opponent_uncertain",
        "wave_state_not_observable",
        "fight_joinability_unknown",
        "bounty_signal_ambiguous",
        "player_link_missing_for_negative_card",
        "teamfight_positioning_requires_replay",
        "shutdown_link_required",
        "weakside_or_tradeoff_possible",
      ]),
    );
  });
});
