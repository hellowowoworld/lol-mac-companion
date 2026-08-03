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
  DetectorJunglePressureEvent,
  DetectorNoCall,
} from "../core/detector.types";

const conceptId = "jungle_pressure" as const;

function getJungleEvidenceIds(event: DetectorJunglePressureEvent): string[] {
  return event.evidenceAtomIds ?? [event.id, "explicit_jungle_involvement", "jungle_link_context"];
}

function buildJungleAtom(event: DetectorJunglePressureEvent): EvidenceAtom {
  return buildDetectorEvidenceAtom({
    id: `jungle-pressure-event-${event.id}`,
    label: "Explicit jungle-linked punish event",
    source: "derived",
    confidence: event.explicitJungleLink ? "high" : "low",
    value: {
      timestampSeconds: event.timestampSeconds,
      explicitJungleLink: event.explicitJungleLink,
      laneOrEarlyMapRelevant: event.laneOrEarlyMapRelevant,
      materialConsequence: event.materialConsequence,
      repeatedExplicitCount: event.repeatedExplicitCount,
      proximityOnly: event.proximityOnly,
      supportRoamAmbiguity: event.supportRoamAmbiguity,
      broadSkirmishAmbiguity: event.broadSkirmishAmbiguity,
    },
  });
}

export function detectJunglePressureConcept(context: DetectorContext) {
  const evidenceAtoms: EvidenceAtom[] = [];
  const episodes: DerivedEpisode[] = [];
  const candidates: ConceptCandidate[] = [];
  const noCalls: DetectorNoCall[] = [];
  const events = context.junglePressureEvents ?? [];

  if (events.length === 0) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "jungle_link_evidence_missing",
        context: "jungle_pressure requires explicit jungler participation in a punish event.",
      }),
    );
  }

  for (const event of events) {
    const evidenceAtomIds = getJungleEvidenceIds(event);

    if (event.proximityOnly) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "proximity_only_inference",
          evidenceAtomIds,
          context: "Proximity, hover, or pathing inference alone cannot own jungle_pressure.",
          debug: { event },
        }),
      );
      continue;
    }

    if (!event.explicitJungleLink) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "jungle_link_evidence_missing",
          evidenceAtomIds,
          context: "No explicit enemy jungler killer/assist/punish link was supplied.",
          debug: { event },
        }),
      );
      continue;
    }

    evidenceAtoms.push(buildJungleAtom(event));

    if (event.supportRoamAmbiguity || event.broadSkirmishAmbiguity) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: event.supportRoamAmbiguity
            ? "support_roam_ambiguity"
            : "teamfight_positioning_requires_replay",
          evidenceAtomIds,
          context:
            "Support-roam overlap or broad skirmish ambiguity blocks jungle_pressure ownership.",
          debug: { event },
        }),
      );
      continue;
    }

    const strongerOwner = event.objectiveSetupStronger
      ? "objective_setup"
      : event.visionFogStronger
        ? "vision_fog"
        : event.deathTimingStronger
          ? "death_timing"
          : undefined;

    if (strongerOwner) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "jungle_linked_death",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.58,
          reasons: ["Explicit jungle link exists, but a stronger owner was supplied."],
        }),
        noCallReason: "stronger_owner_concept",
        debug: { event },
      });

      episodes.push(episode);
      candidates.push(
        buildConceptCandidate({
          conceptId,
          status: "handoff",
          episodeIds: [episode.id],
          evidenceAtomIds,
          secondaryConceptIds: [strongerOwner],
          reason: "Explicit jungle link should defer to the stronger supplied explanation.",
          score: 0.34,
          handoffTo: strongerOwner,
          noCallReason: "stronger_owner_concept",
        }),
      );
      continue;
    }

    if (event.alliedCoverExplicit) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "allied_cover_support",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.48,
          reasons: ["Explicit allied-cover context is support-only in V1."],
        }),
        debug: { event },
      });

      episodes.push(episode);
      candidates.push(
        buildConceptCandidate({
          conceptId,
          status: "support_only",
          episodeIds: [episode.id],
          evidenceAtomIds,
          secondaryConceptIds: ["lane_stability"],
          reason: "Allied cover context is not ownership-grade jungle_pressure evidence.",
          score: 0.36,
        }),
      );
    }

    if (!event.laneOrEarlyMapRelevant || !event.materialConsequence) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "no_clear_map_consequence",
          evidenceAtomIds,
          context:
            "Explicit jungle link needs lane/early-map relevance and material consequence for V1 ownership.",
          debug: { event },
        }),
      );
      continue;
    }

    const linkedEpisode = buildDerivedEpisode({
      conceptId,
      episodeType: "jungle_linked_death",
      evidenceAtomIds,
      confidence: buildConfidence({
        score: 0.72,
        evidenceQuality: 0.82,
        reasons: ["Explicit jungle-linked punish had visible lane or early-map consequence."],
      }),
      debug: { event },
    });

    episodes.push(linkedEpisode);
    const ownerEpisodeIds = [linkedEpisode.id];

    if ((event.repeatedExplicitCount ?? 0) >= 2) {
      const repeatedEpisode = buildDerivedEpisode({
        conceptId,
        episodeType: "repeated_jungle_linked_deaths",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.78,
          evidenceQuality: 0.84,
          reasons: ["Repeated explicit jungle-linked punish events were supplied."],
        }),
        debug: { repeatedExplicitCount: event.repeatedExplicitCount },
      });

      episodes.push(repeatedEpisode);
      ownerEpisodeIds.push(repeatedEpisode.id);
    }

    candidates.push(
      buildConceptCandidate({
        conceptId,
        episodeIds: ownerEpisodeIds,
        evidenceAtomIds,
        secondaryConceptIds: ["lane_stability", "death_timing"],
        reason:
          "Explicit jungler participation plus material lane/early-map consequence supports narrow V1 jungle_pressure ownership.",
        score: (event.repeatedExplicitCount ?? 0) >= 2 ? 0.78 : 0.72,
        confidence: buildConfidence({
          score: (event.repeatedExplicitCount ?? 0) >= 2 ? 0.78 : 0.72,
          evidenceQuality: 0.84,
          reasons: ["Explicit jungle-link gate passed."],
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
      "lane_stability_over_jungle_pressure_when_only_output_deficit_is_visible",
      "death_timing_over_jungle_pressure_when_timing_is_primary",
      "vision_fog_over_jungle_pressure_when_information_space_is_primary",
      "objective_setup_over_jungle_pressure_when_setup_window_is_primary",
    ],
  });
}
