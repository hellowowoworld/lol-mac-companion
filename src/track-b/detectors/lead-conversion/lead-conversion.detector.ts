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
  DetectorLeadConversionWindow,
  DetectorNoCall,
} from "../core/detector.types";

const conceptId = "lead_conversion" as const;

function getLeadEvidenceIds(window: DetectorLeadConversionWindow): string[] {
  return window.evidenceAtomIds ?? [window.id, "ahead_state_window", "lead_conversion_cost"];
}

function hasMultiWindowSupport(window: DetectorLeadConversionWindow): boolean {
  return window.costEpisodeCount >= 2 || (window.repeatedComparableHistoryCount ?? 0) >= 2;
}

function hasPlayerLinkedNegative(window: DetectorLeadConversionWindow): boolean {
  return (window.playerLinkedNegativeEvents ?? 0) > 0;
}

function buildLeadAtom(window: DetectorLeadConversionWindow): EvidenceAtom {
  return buildDetectorEvidenceAtom({
    id: `lead-conversion-window-${window.id}`,
    label: "Ahead-state conversion window",
    source: "derived",
    confidence: window.aheadStateConfirmed ? "medium" : "low",
    value: {
      kind: window.kind,
      aheadStateConfirmed: window.aheadStateConfirmed,
      playerState: window.playerState,
      teamState: window.teamState,
      costEpisodeCount: window.costEpisodeCount,
      repeatedComparableHistoryCount: window.repeatedComparableHistoryCount,
      playerLinkedNegativeEvents: window.playerLinkedNegativeEvents,
      deathAfterLeadWindow: window.deathAfterLeadWindow,
      objectiveLossWhileAhead: window.objectiveLossWhileAhead,
      shutdownSwing: window.shutdownSwing,
      isolatedSwingOnly: window.isolatedSwingOnly,
    },
  });
}

export function detectLeadConversionConcept(context: DetectorContext) {
  const evidenceAtoms: EvidenceAtom[] = [];
  const episodes: DerivedEpisode[] = [];
  const candidates: ConceptCandidate[] = [];
  const noCalls: DetectorNoCall[] = [];
  const windows = context.leadConversionWindows ?? [];

  if (windows.length === 0) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "ahead_state_missing",
        context: "lead_conversion requires a confirmed ahead-state window before ownership.",
      }),
    );
  }

  for (const window of windows) {
    const evidenceAtomIds = getLeadEvidenceIds(window);

    if (!window.aheadStateConfirmed || window.kind !== "confirmed_ahead_state") {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "ahead_state_missing",
          evidenceAtomIds,
          context: "No confirmed ahead-state window was supplied for lead_conversion.",
          debug: { window },
        }),
      );
      continue;
    }

    evidenceAtoms.push(buildLeadAtom(window));

    const stateEpisode = buildDerivedEpisode({
      conceptId,
      episodeType: "lead_state_at_checkpoint",
      evidenceAtomIds,
      confidence: buildConfidence({
        score: 0.6,
        evidenceQuality: 0.72,
        reasons: ["Confirmed ahead-state window was supplied."],
      }),
      debug: { window },
    });

    episodes.push(stateEpisode);

    if (window.shutdownSwing) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "shutdown_swing_as_tag",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.5,
          reasons: ["Shutdown swing is a support tag unless broader lead-conversion evidence is present."],
        }),
        debug: { window },
      });
      episodes.push(episode);
    }

    const strongerOwner = window.shutdownCentral
      ? "shutdown_handling"
      : window.objectiveSetupDominant
        ? "objective_setup"
        : window.deathTimingDominant
          ? "death_timing"
          : window.positiveTrade
            ? "objective_trade"
            : window.playBehindShift
              ? "play_behind"
              : undefined;

    if (strongerOwner) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: window.positiveTrade ? "objective_trade_with_value" : "lead_lost_after_swing",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.48,
          reasons: ["Ahead-state context exists, but stronger owner was supplied."],
        }),
        noCallReason: "stronger_owner_concept",
        debug: { window },
      });

      episodes.push(episode);
      candidates.push(
        buildConceptCandidate({
          conceptId,
          status: window.positiveTrade ? "suppressed" : "handoff",
          episodeIds: [stateEpisode.id, episode.id],
          evidenceAtomIds,
          secondaryConceptIds: [strongerOwner],
          reason: "lead_conversion should defer to the stronger supplied owner for this window.",
          score: 0.28,
          suppressedBy: window.positiveTrade ? strongerOwner : undefined,
          handoffTo: strongerOwner,
          noCallReason: "stronger_owner_concept",
        }),
      );
      continue;
    }

    if (window.isolatedSwingOnly || !hasMultiWindowSupport(window)) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "isolated_swing_only",
          evidenceAtomIds,
          context:
            "One isolated swing is not enough for lead_conversion ownership in V1.",
          debug: { window },
        }),
      );
      continue;
    }

    if (!hasPlayerLinkedNegative(window) && window.costEpisodeCount > 0) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "player_link_missing_for_negative_card",
          evidenceAtomIds,
          context:
            "Negative lead_conversion ownership needs a player-linked component, not team context alone.",
          debug: { window },
        }),
      );
      continue;
    }

    const ownerEpisodeIds = [stateEpisode.id];

    if (window.costEpisodeCount > 0) {
      const swingEpisode = buildDerivedEpisode({
        conceptId,
        episodeType: "lead_lost_after_swing",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.68,
          reasons: ["Multiple ahead-state conversion cost episodes were supplied."],
        }),
        debug: { window },
      });
      episodes.push(swingEpisode);
      ownerEpisodeIds.push(swingEpisode.id);
    }

    if (window.deathAfterLeadWindow) {
      const deathEpisode = buildDerivedEpisode({
        conceptId,
        episodeType: "death_after_lead_window",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.62,
          reasons: ["Death after lead window was supplied as one cost component."],
        }),
        debug: { window },
      });
      episodes.push(deathEpisode);
      ownerEpisodeIds.push(deathEpisode.id);
    }

    if (window.objectiveLossWhileAhead) {
      const objectiveEpisode = buildDerivedEpisode({
        conceptId,
        episodeType: "objective_loss_while_ahead",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.64,
          reasons: ["Objective loss while ahead was supplied as one cost component."],
        }),
        debug: { window },
      });
      episodes.push(objectiveEpisode);
      ownerEpisodeIds.push(objectiveEpisode.id);
    }

    if ((window.repeatedComparableHistoryCount ?? 0) >= 2) {
      const repeatedEpisode = buildDerivedEpisode({
        conceptId,
        episodeType: "repeated_failed_lead_conversion",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.76,
          sampleQuality: 0.78,
          reasons: ["Repeated comparable ahead-state cost history was supplied."],
        }),
        debug: { repeatedComparableHistoryCount: window.repeatedComparableHistoryCount },
      });
      episodes.push(repeatedEpisode);
      ownerEpisodeIds.push(repeatedEpisode.id);
    }

    if ((window.improvementSignals ?? 0) > 0) {
      const improvementEpisode = buildDerivedEpisode({
        conceptId,
        episodeType: "lead_conversion_improvement",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.6,
          reasons: ["Improvement signal supplied for lead conversion context."],
        }),
        debug: { improvementSignals: window.improvementSignals },
      });
      episodes.push(improvementEpisode);
      ownerEpisodeIds.push(improvementEpisode.id);
    }

    candidates.push(
      buildConceptCandidate({
        conceptId,
        episodeIds: ownerEpisodeIds,
        evidenceAtomIds,
        secondaryConceptIds: ["death_timing", "objective_setup"],
        reason:
          "Confirmed ahead state plus multiple aligned player-linked conversion costs supports narrow V1 lead_conversion ownership.",
        score: (window.repeatedComparableHistoryCount ?? 0) >= 2 ? 0.76 : 0.7,
        confidence: buildConfidence({
          score: (window.repeatedComparableHistoryCount ?? 0) >= 2 ? 0.76 : 0.7,
          evidenceQuality: 0.76,
          sampleQuality: (window.repeatedComparableHistoryCount ?? 0) >= 2 ? 0.78 : 0.58,
          reasons: ["Lead conversion multi-window gate passed."],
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
      "shutdown_handling_over_lead_conversion_when_explicit_bounty_is_central",
      "objective_setup_over_lead_conversion_when_single_setup_failure_dominates",
      "death_timing_over_lead_conversion_when_costly_death_is_primary",
      "objective_trade_suppresses_lead_conversion_blame_when_trade_is_real",
      "play_behind_over_lead_conversion_after_state_flips_to_deficit",
    ],
  });
}
