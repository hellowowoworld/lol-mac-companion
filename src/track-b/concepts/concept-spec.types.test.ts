import { describe, expect, it } from "vitest";

import type {
  BaseDeepConceptSpec,
  DeepConceptSpec,
} from "./concept-spec.types";

describe("deep concept spec base types", () => {
  it("supports a minimal base deep concept spec fixture", () => {
    const fixture: BaseDeepConceptSpec = {
      conceptId: "objective_setup",
      displayName: "Objective setup",
      definition: "Fixture definition.",
      includes: [],
      excludes: [],
      ownerRule: "Fixture owner rule.",
      surfaceGate: { v1OwnerCardMinimumConfidence: "medium" },
      secondaryTagCandidates: ["death_timing"],
      strongerOwnerConcepts: ["death_timing"],
      suppressionRules: [],
      ownerHandoffRules: [],
      requiredEvidenceAtoms: [],
      supportingEvidenceAtoms: [],
      weakeningEvidenceAtoms: [],
      v1PositiveEpisodes: [],
      v1GuardedPositiveEpisodes: [],
      v1WeakeningEpisodes: [],
      laterEpisodes: [],
      relationTemplateIds: [],
      noCallReasons: [],
      userFacingWordingTemplates: {},
      debugOnlyFields: [],
      forbiddenClaims: [],
      implementationBoundary: {
        v1: [],
        v1_5: [],
        v2: [],
        deferAvoid: [],
      },
    };

    expect(fixture.conceptId).toBe("objective_setup");
    expect(fixture.displayName).toBe("Objective setup");
  });

  it("allows partial low, medium, and high wording templates", () => {
    const fixture: Pick<BaseDeepConceptSpec, "userFacingWordingTemplates"> = {
      userFacingWordingTemplates: {
        low: "Low confidence wording.",
        medium: { product: "Medium confidence wording." },
        high: "High confidence wording.",
      },
    };

    expect(fixture.userFacingWordingTemplates.low).toBe(
      "Low confidence wording.",
    );
    expect(fixture.userFacingWordingTemplates.medium).toEqual({
      product: "Medium confidence wording.",
    });
    expect(fixture.userFacingWordingTemplates.high).toBe(
      "High confidence wording.",
    );
  });

  it("allows concept-specific extra fields", () => {
    const fixture: DeepConceptSpec<{
      operationalDefaults: { setupWindowSeconds: number };
    }> = {
      conceptId: "objective_setup",
      displayName: "Objective setup",
      definition: "Fixture definition.",
      includes: [],
      excludes: [],
      ownerRule: "Fixture owner rule.",
      surfaceGate: {},
      secondaryTagCandidates: [],
      strongerOwnerConcepts: [],
      suppressionRules: [],
      ownerHandoffRules: [],
      requiredEvidenceAtoms: [],
      supportingEvidenceAtoms: [],
      weakeningEvidenceAtoms: [],
      v1PositiveEpisodes: [],
      v1GuardedPositiveEpisodes: [],
      v1WeakeningEpisodes: [],
      laterEpisodes: [],
      relationTemplateIds: [],
      noCallReasons: [],
      userFacingWordingTemplates: {},
      debugOnlyFields: [],
      forbiddenClaims: [],
      implementationBoundary: {
        v1: [],
        v1_5: [],
        v2: [],
        deferAvoid: [],
      },
      operationalDefaults: { setupWindowSeconds: 90 },
    };

    expect(fixture.operationalDefaults.setupWindowSeconds).toBe(90);
  });
});
