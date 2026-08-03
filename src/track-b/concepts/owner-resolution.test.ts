import { describe, expect, it } from "vitest";

import {
  DEFAULT_MAX_SECONDARY_TAGS,
  createOwnerResolution,
  limitSecondaryTags,
} from "./owner-resolution";

describe("concept owner resolution helpers", () => {
  it("supports one primary owner plus limited secondary tags", () => {
    const resolution = createOwnerResolution({
      primaryOwner: "objective_setup",
      secondaryTags: [
        "death_timing",
        "vision_fog",
        "side_rotation",
        "fight_selection",
      ],
    });

    expect(resolution.primaryOwner).toBe("objective_setup");
    expect(resolution.secondaryTags).toEqual(["death_timing", "vision_fog"]);
    expect(resolution.maxSecondaryTags).toBe(DEFAULT_MAX_SECONDARY_TAGS);
    expect(resolution.status).toBe("resolved");
  });

  it("supports suppressed concepts, contradiction reasons, and handoffs", () => {
    const resolution = createOwnerResolution({
      primaryOwner: "objective_setup",
      suppressedConcepts: [
        {
          conceptId: "death_timing",
          suppressedBy: "objective_setup",
          reason: "stronger_owner_concept",
          evidenceAtomIds: ["objective_timestamp"],
        },
      ],
      contradictionReasons: ["meaningful trade may have occurred"],
      handoffs: [
        {
          fromConceptId: "death_timing",
          toConceptId: "objective_setup",
          reason: "stronger_owner_concept",
          evidenceAtomIds: ["objective_timestamp"],
          conflictRuleId:
            "objective_setup_over_death_timing_when_objective_link_is_strong",
        },
      ],
      conflictRuleIds: [
        "objective_setup_over_death_timing_when_objective_link_is_strong",
      ],
    });

    expect(resolution.suppressedConcepts[0]?.conceptId).toBe("death_timing");
    expect(resolution.contradictionReasons).toContain(
      "meaningful trade may have occurred",
    );
    expect(resolution.handoffs[0]?.toConceptId).toBe("objective_setup");
    expect(resolution.handoffs[0]?.conflictRuleId).toBe(
      "objective_setup_over_death_timing_when_objective_link_is_strong",
    );
    expect(resolution.conflictRuleIds).toContain(
      "objective_setup_over_death_timing_when_objective_link_is_strong",
    );
  });

  it("allows custom secondary tag limits", () => {
    expect(
      limitSecondaryTags(
        ["death_timing", "vision_fog", "side_rotation"],
        2,
      ),
    ).toEqual(["death_timing", "vision_fog"]);
  });

  it("can represent no-call conflict outcomes", () => {
    const resolution = createOwnerResolution({
      primaryOwner: null,
      status: "no_call",
      noCallReason: "fight_joinability_unknown",
      contradictionReasons: ["fight was not clearly joinable"],
    });

    expect(resolution.primaryOwner).toBeNull();
    expect(resolution.status).toBe("no_call");
    expect(resolution.noCallReason).toBe("fight_joinability_unknown");
  });
});
