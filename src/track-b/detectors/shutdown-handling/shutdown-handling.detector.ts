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
  DetectorShutdownEvent,
} from "../core/detector.types";

const conceptId = "shutdown_handling" as const;

function getShutdownEvidenceIds(event: DetectorShutdownEvent): string[] {
  return event.evidenceAtomIds ?? [event.id, "shutdown_explicit_link", "shutdown_bounty_gold"];
}

function hasClearMapConsequence(event: DetectorShutdownEvent): boolean {
  return Boolean(
    event.mapConsequence &&
      event.mapConsequence !== "neutral_or_no_clear_consequence" &&
      event.mapConsequence !== "unknown",
  );
}

function hasRepeatedExplicitHistory(event: DetectorShutdownEvent): boolean {
  return (event.repeatedExplicitHistoryCount ?? 0) >= 2;
}

function isPositiveShutdownHarvest(event: DetectorShutdownEvent): boolean {
  return (
    event.perspective === "player_collected_shutdown" ||
    event.perspective === "team_collected_shutdown"
  );
}

function buildShutdownAtom(event: DetectorShutdownEvent): EvidenceAtom {
  return buildDetectorEvidenceAtom({
    id: `shutdown-event-${event.id}`,
    label: "Explicit shutdown event",
    source: "timeline",
    confidence: event.explicitShutdownLink ? "high" : "low",
    value: {
      timestampSeconds: event.timestampSeconds,
      perspective: event.perspective,
      explicitShutdownLink: event.explicitShutdownLink,
      shutdownBountyGold: event.shutdownBountyGold,
      mapConsequence: event.mapConsequence,
      repeatedExplicitHistoryCount: event.repeatedExplicitHistoryCount,
      favourableTrade: event.favourableTrade,
      denseTeamfight: event.denseTeamfight,
      objectiveSetupStronger: event.objectiveSetupStronger,
      aggregateOnly: event.aggregateOnly,
      legacyOnly: event.legacyOnly,
    },
  });
}

export function detectShutdownHandlingConcept(context: DetectorContext) {
  const evidenceAtoms: EvidenceAtom[] = [];
  const episodes: DerivedEpisode[] = [];
  const candidates: ConceptCandidate[] = [];
  const noCalls: DetectorNoCall[] = [];
  const shutdownEvents = context.shutdownEvents ?? [];

  if (shutdownEvents.length === 0) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "shutdown_link_required",
        context:
          "shutdown_handling requires an explicit normalized shutdown event link before ownership.",
      }),
    );
  }

  for (const event of shutdownEvents) {
    const evidenceAtomIds = getShutdownEvidenceIds(event);

    if (event.aggregateOnly || event.legacyOnly) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: event.aggregateOnly ? "aggregate_bounty_only" : "bounty_signal_ambiguous",
          evidenceAtomIds,
          context:
            "Aggregate, legacy, or UI-inferred bounty evidence cannot own shutdown_handling.",
          debug: { event },
        }),
      );
      continue;
    }

    if (!event.explicitShutdownLink) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "shutdown_link_required",
          evidenceAtomIds,
          context:
            "No explicit event-level shutdownBounty link was available for shutdown_handling ownership.",
          debug: { event },
        }),
      );
      continue;
    }

    evidenceAtoms.push(buildShutdownAtom(event));

    if (event.denseTeamfight && !hasClearMapConsequence(event)) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "teamfight_positioning_requires_replay",
          evidenceAtomIds,
          context:
            "Clustered fight shutdown evidence without clear map consequence is too ambiguous for ownership.",
          debug: { event },
        }),
      );
      continue;
    }

    if (event.favourableTrade) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "low_consequence_bounty_death",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.54,
          reasons: ["Favourable trade weakens shutdown_handling ownership."],
        }),
        noCallReason: "favourable_trade_contradiction",
        debug: { event },
      });

      episodes.push(episode);
      candidates.push(
        buildConceptCandidate({
          conceptId,
          status: "suppressed",
          episodeIds: [episode.id],
          evidenceAtomIds,
          reason:
            "Favourable trade makes shutdown_handling ownership too strong for this event.",
          score: 0.2,
          suppressedBy: "objective_trade",
          noCallReason: "favourable_trade_contradiction",
        }),
      );
      continue;
    }

    if (event.objectiveSetupStronger) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "shutdown_death",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.58,
          reasons: ["Explicit shutdown death is present, but setup chain is stronger."],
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
          secondaryConceptIds: ["objective_setup"],
          reason:
            "The explicit shutdown event is linked to a stronger objective setup failure.",
          score: 0.38,
          handoffTo: "objective_setup",
          noCallReason: "stronger_owner_concept",
        }),
      );
      continue;
    }

    if (!hasClearMapConsequence(event) && !hasRepeatedExplicitHistory(event)) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "low_consequence_bounty_death",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.46,
          reasons: ["Explicit shutdown link exists without clear consequence or repeated history."],
        }),
        noCallReason: "no_clear_map_consequence",
        debug: { event },
      });

      episodes.push(episode);
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "no_clear_map_consequence",
          evidenceAtomIds,
          context:
            "Explicit shutdown evidence needs clear map consequence or repeated explicit history for V1 ownership.",
          debug: { event },
        }),
      );
      continue;
    }

    const shutdownEpisode = buildDerivedEpisode({
      conceptId,
      episodeType: isPositiveShutdownHarvest(event) ? "bounty_harvest" : "shutdown_death",
      evidenceAtomIds,
      confidence: buildConfidence({
        score: hasClearMapConsequence(event) ? 0.76 : 0.68,
        evidenceQuality: 0.86,
        reasons: [
          hasClearMapConsequence(event)
            ? "Explicit shutdown event had a clear map consequence."
            : "Repeated explicit shutdown history supports the event.",
        ],
      }),
      debug: { event },
    });

    episodes.push(shutdownEpisode);

    const ownerEpisodeIds = [shutdownEpisode.id];

    if (hasClearMapConsequence(event) && !isPositiveShutdownHarvest(event)) {
      const consequenceEpisode = buildDerivedEpisode({
        conceptId,
        episodeType: "shutdown_death_with_map_loss",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.78,
          evidenceQuality: 0.86,
          reasons: ["Explicit shutdown death was followed by clear map consequence."],
        }),
        debug: { event },
      });

      episodes.push(consequenceEpisode);
      ownerEpisodeIds.push(consequenceEpisode.id);
    }

    candidates.push(
      buildConceptCandidate({
        conceptId,
        episodeIds: ownerEpisodeIds,
        evidenceAtomIds,
        secondaryConceptIds: ["death_timing", "lead_conversion"],
        reason:
          "Explicit shutdown linkage plus consequence or repeated explicit history supports narrow V1 shutdown_handling ownership.",
        score: hasClearMapConsequence(event) ? 0.78 : 0.68,
        confidence: buildConfidence({
          score: hasClearMapConsequence(event) ? 0.78 : 0.68,
          evidenceQuality: 0.86,
          reasons: ["Strict explicit shutdown gate passed."],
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
    preferredOwner: conceptId,
    conflictRuleIds: [
      "shutdown_handling_requires_explicit_shutdown_link",
      "objective_setup_over_shutdown_handling_when_setup_chain_is_stronger",
      "lead_conversion_defers_to_shutdown_handling_for_single_explicit_shutdown_event",
    ],
  });
}
