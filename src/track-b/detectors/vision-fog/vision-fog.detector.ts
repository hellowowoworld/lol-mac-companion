import {
  buildConceptCandidate,
  buildConfidence,
  buildDerivedEpisode,
  buildDetectorEvidenceAtom,
  buildDetectorNoCall,
  buildDetectorRunResult,
} from "../core/detector.builders";
import type { DerivedEpisode, EvidenceAtom } from "../../concepts/concept.types";
import type {
  ConceptCandidate,
  DetectorContext,
  DetectorNoCall,
  DetectorVisionFogContext,
} from "../core/detector.types";

const conceptId = "vision_fog" as const;

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

function getVisionEvidenceIds(context: DetectorVisionFogContext): string[] {
  return context.evidenceAtomIds ?? [
    context.deathTimestampSeconds
      ? `death-${context.deathTimestampSeconds}`
      : "vision-region-context",
    "vision_region_context",
  ];
}

function buildVisionAtom(context: DetectorVisionFogContext): EvidenceAtom {
  return buildDetectorEvidenceAtom({
    id: `vision-fog-${context.deathTimestampSeconds ?? context.exposureKind}`,
    label: "Low-information exposure context",
    source: "derived",
    confidence: context.deathTimestampSeconds ? "medium" : "low",
    value: {
      exposureKind: context.exposureKind,
      deathTimestampSeconds: context.deathTimestampSeconds,
      repeatedRegionCount: context.repeatedRegionCount,
      objectiveLinked: context.objectiveLinked,
      explicitJungleInvolvement: context.explicitJungleInvolvement,
      denseTeamfight: context.denseTeamfight,
      wardDataAnomalous: context.wardDataAnomalous,
      visionScoreOnly: context.visionScoreOnly,
    },
  });
}

function getEpisodeType(context: DetectorVisionFogContext) {
  if (context.exposureKind === "river") {
    return "river_fog_death" as const;
  }

  if (context.exposureKind === "objective_approach") {
    return "objective_approach_death" as const;
  }

  if (context.exposureKind === "enemy_jungle_entry") {
    return "enemy_jungle_entry_death" as const;
  }

  return undefined;
}

export function detectVisionFogConcept(context: DetectorContext) {
  const evidenceAtoms: EvidenceAtom[] = [];
  const episodes: DerivedEpisode[] = [];
  const candidates: ConceptCandidate[] = [];
  const noCalls: DetectorNoCall[] = [];
  const fogContexts = context.visionFogContexts ?? [];

  if (fogContexts.length === 0) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "death_region_uncertain",
        context:
          "Vision/fog detector requires region-specific death or approach context, not vision totals alone.",
      }),
    );
  }

  for (const fogContext of fogContexts) {
    const evidenceAtomIds = getVisionEvidenceIds(fogContext);

    if (fogContext.visionScoreOnly) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "vision_score_only",
          evidenceAtomIds,
          context: "Vision score or ward totals alone cannot own vision_fog in V1.",
        }),
      );
      continue;
    }

    if (fogContext.wardDataAnomalous) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "ward_data_anomaly",
          evidenceAtomIds,
          context: "Ward data anomaly blocks vision corroboration for vision_fog ownership.",
        }),
      );
      continue;
    }

    if (fogContext.denseTeamfight) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "teamfight_positioning_requires_replay",
          evidenceAtomIds,
          context:
            "Dense fight context makes low-information exposure ambiguous without replay.",
        }),
      );
      continue;
    }

    if (fogContext.explicitJungleInvolvement) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "jungle_linked_death",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.56,
          reasons: ["Explicit enemy jungler involvement should hand off to jungle_pressure."],
        }),
        noCallReason: "stronger_owner_concept",
      });

      episodes.push(episode);
      candidates.push(
        buildConceptCandidate({
          conceptId,
          status: "handoff",
          episodeIds: [episode.id],
          evidenceAtomIds,
          secondaryConceptIds: ["jungle_pressure"],
          reason:
            "Explicit jungle involvement is a stronger future owner than vision_fog for this event.",
          score: 0.34,
          handoffTo: "jungle_pressure",
          noCallReason: "stronger_owner_concept",
        }),
      );
      continue;
    }

    evidenceAtoms.push(buildVisionAtom(fogContext));

    if (!fogContext.deathTimestampSeconds) {
      if (fogContext.exposureKind === "objective_approach" && fogContext.objectiveLinked) {
        const episode = buildDerivedEpisode({
          conceptId,
          episodeType: "low_vision_objective_approach",
          evidenceAtomIds,
          confidence: buildConfidence({
            score: 0.42,
            reasons: ["Objective approach evidence without a death is support-only in V1."],
          }),
        });

        episodes.push(episode);
        candidates.push(
          buildConceptCandidate({
            conceptId,
            status: "support_only",
            episodeIds: [episode.id],
            evidenceAtomIds,
            secondaryConceptIds: ["objective_setup"],
            reason:
              "Non-death low-vision objective approach stays support-only for V1 vision_fog.",
            score: 0.35,
          }),
        );
      }

      continue;
    }

    const episodeType = getEpisodeType(fogContext);

    if (!episodeType) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "death_region_uncertain",
          evidenceAtomIds,
          context: "Death region bucket is not specific enough for vision_fog ownership.",
        }),
      );
      continue;
    }

    const fogEpisode = buildDerivedEpisode({
      conceptId,
      episodeType,
      evidenceAtomIds,
      confidence: buildConfidence({
        score: fogContext.exposureKind === "objective_approach" ? 0.64 : 0.68,
        timelineQuality: 0.75,
        reasons: ["Region-specific low-information death evidence is present."],
      }),
      debug: { fogContext },
    });

    episodes.push(fogEpisode);

    const ownerEpisodeIds = [fogEpisode.id];

    if ((fogContext.repeatedRegionCount ?? 0) >= 2) {
      const repeatedEpisode = buildDerivedEpisode({
        conceptId,
        episodeType: "repeated_fog_region_death",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.72,
          timelineQuality: 0.76,
          reasons: ["Repeated low-information region pattern was supplied."],
        }),
        debug: { repeatedRegionCount: fogContext.repeatedRegionCount },
      });

      episodes.push(repeatedEpisode);
      ownerEpisodeIds.push(repeatedEpisode.id);
    }

    candidates.push(
      buildConceptCandidate({
        conceptId,
        episodeIds: ownerEpisodeIds,
        evidenceAtomIds,
        secondaryConceptIds: fogContext.objectiveLinked
          ? ["objective_setup", "death_timing"]
          : ["death_timing"],
        reason:
          "Specific region/timing death evidence supports narrow V1 vision_fog ownership.",
        score: (fogContext.repeatedRegionCount ?? 0) >= 2 ? 0.72 : 0.66,
        confidence: buildConfidence({
          score: (fogContext.repeatedRegionCount ?? 0) >= 2 ? 0.72 : 0.66,
          timelineQuality: 0.76,
          reasons: [
            (fogContext.repeatedRegionCount ?? 0) >= 2
              ? "Repeated region pattern strengthened the call."
              : "Single region-specific death supports a conservative call.",
          ],
        }),
      }),
    );
  }

  return buildDetectorRunResult({
    conceptId,
    evidenceAtoms,
    relationEdges: [],
    episodes,
    candidates,
    noCalls,
    conflictRuleIds: [
      "objective_setup_over_vision_fog_when_setup_chain_is_stronger",
      "jungle_pressure_over_vision_fog_when_explicit_jungle_link_exists",
      "death_timing_over_vision_fog_when_region_specificity_is_weak",
    ],
  });
}
