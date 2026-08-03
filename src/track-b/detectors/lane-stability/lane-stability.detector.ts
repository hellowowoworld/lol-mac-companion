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
  DetectorLaneCheckpoint,
  DetectorNoCall,
} from "../core/detector.types";

const conceptId = "lane_stability" as const;

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

function getLaneCheckpointEvidenceIds(checkpoint: DetectorLaneCheckpoint): string[] {
  return checkpoint.evidenceAtomIds ?? [
    `lane-checkpoint-${checkpoint.minute}`,
    "lane_opponent_pairing",
    "lane_checkpoint_delta",
  ];
}

function hasOwnerGradePairing(checkpoint: DetectorLaneCheckpoint): boolean {
  if (checkpoint.botDuoAmbiguous) {
    return false;
  }

  return checkpoint.pairingConfidence === "high" || checkpoint.pairingConfidence === "medium";
}

function isLaneCheckpointDeficit(checkpoint: DetectorLaneCheckpoint): boolean {
  return (
    (checkpoint.csDeltaVsOpponent ?? 0) <= -12 ||
    (checkpoint.goldDeltaVsOpponent ?? 0) <= -500 ||
    (checkpoint.xpDeltaVsOpponent ?? 0) <= -400
  );
}

function buildLaneCheckpointAtom(checkpoint: DetectorLaneCheckpoint): EvidenceAtom {
  return buildDetectorEvidenceAtom({
    id: `lane-stability-checkpoint-${checkpoint.minute}`,
    label: `${checkpoint.minute}m lane-relative checkpoint`,
    source: "derived",
    confidence: checkpoint.pairingConfidence === "high" ? "high" : "medium",
    value: {
      minute: checkpoint.minute,
      pairingConfidence: checkpoint.pairingConfidence,
      role: checkpoint.role,
      csDeltaVsOpponent: checkpoint.csDeltaVsOpponent,
      goldDeltaVsOpponent: checkpoint.goldDeltaVsOpponent,
      xpDeltaVsOpponent: checkpoint.xpDeltaVsOpponent,
      botDuoAmbiguous: checkpoint.botDuoAmbiguous,
      weaksideTradeoff: checkpoint.weaksideTradeoff,
    },
  });
}

export function detectLaneStabilityConcept(context: DetectorContext) {
  const evidenceAtoms: EvidenceAtom[] = [];
  const episodes: DerivedEpisode[] = [];
  const candidates: ConceptCandidate[] = [];
  const noCalls: DetectorNoCall[] = [];
  const checkpoints = context.laneCheckpoints ?? [];

  if (checkpoints.length === 0) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "checkpoint_data_missing",
        context: "Lane stability detector requires lane-relative checkpoint evidence.",
      }),
    );
  }

  for (const checkpoint of checkpoints) {
    const evidenceAtomIds = getLaneCheckpointEvidenceIds(checkpoint);

    if (checkpoint.botDuoAmbiguous) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "support_adc_pairing_ambiguous",
          evidenceAtomIds,
          context:
            "Bot-lane or duo-lane ambiguity blocks lane_stability ownership in V1.",
        }),
      );
      continue;
    }

    if (!hasOwnerGradePairing(checkpoint)) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "lane_opponent_uncertain",
          evidenceAtomIds,
          context:
            "Lane opponent pairing is not reliable enough for lane_stability ownership.",
        }),
      );
      continue;
    }

    evidenceAtoms.push(buildLaneCheckpointAtom(checkpoint));
  }

  const ownerGradeCheckpoints = checkpoints.filter(hasOwnerGradePairing);
  const deficitCheckpoints = ownerGradeCheckpoints.filter(isLaneCheckpointDeficit);
  const deficitEvidenceAtomIds = unique(deficitCheckpoints.flatMap(getLaneCheckpointEvidenceIds));
  const persistentDeficit = deficitCheckpoints.length >= 2;
  const recovered = deficitCheckpoints.length > 0 && ownerGradeCheckpoints.length > deficitCheckpoints.length;
  const firstDeathLedCollapse = deficitCheckpoints.some(
    (checkpoint) => checkpoint.firstDeathLedCollapse,
  );
  const positiveTradeoff = deficitCheckpoints.some(
    (checkpoint) => checkpoint.weaksideTradeoff === "meaningful",
  );

  for (const checkpoint of deficitCheckpoints) {
    const evidenceAtomIds = getLaneCheckpointEvidenceIds(checkpoint);

    const laneDeficitEpisode = buildDerivedEpisode({
      conceptId,
      episodeType: "lane_checkpoint_deficit",
      evidenceAtomIds,
      confidence: buildConfidence({
        score: checkpoint.pairingConfidence === "high" ? 0.72 : 0.62,
        roleContextQuality: checkpoint.pairingConfidence === "high" ? 0.86 : 0.68,
        reasons: ["Lane-relative checkpoint trailed the likely direct counterpart."],
      }),
      debug: { checkpoint },
    });

    episodes.push(laneDeficitEpisode);
    episodes.push(
      buildDerivedEpisode({
        conceptId,
        episodeType: "lane_opponent_checkpoint_gap",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: checkpoint.pairingConfidence === "high" ? 0.7 : 0.6,
          roleContextQuality: checkpoint.pairingConfidence === "high" ? 0.86 : 0.68,
          reasons: ["Counterpart gap was observed with acceptable pairing confidence."],
        }),
        debug: { checkpoint },
      }),
    );
  }

  if (firstDeathLedCollapse) {
    const episode = buildDerivedEpisode({
      conceptId,
      episodeType: "first_death_lane_collapse",
      evidenceAtomIds: deficitEvidenceAtomIds,
      confidence: buildConfidence({
        score: 0.52,
        reasons: ["First major lane swing was marked as death-led."],
      }),
      noCallReason: "stronger_owner_concept",
    });

    episodes.push(episode);
    candidates.push(
      buildConceptCandidate({
        conceptId,
        status: "handoff",
        episodeIds: [episode.id],
        evidenceAtomIds: deficitEvidenceAtomIds,
        secondaryConceptIds: ["death_timing"],
        reason:
          "Death-led lane collapse should remain available to death_timing as stronger owner.",
        score: 0.34,
        handoffTo: "death_timing",
        noCallReason: "stronger_owner_concept",
      }),
    );
  }

  if (positiveTradeoff) {
    const episode = buildDerivedEpisode({
      conceptId,
      episodeType: "weakside_tradeoff_positive",
      evidenceAtomIds: deficitEvidenceAtomIds,
      confidence: buildConfidence({
        score: 0.58,
        reasons: ["Weakside or team-value tradeoff suppresses lane blame."],
      }),
      noCallReason: "weakside_or_tradeoff_possible",
    });

    episodes.push(episode);
    candidates.push(
      buildConceptCandidate({
        conceptId,
        status: "suppressed",
        episodeIds: [episode.id],
        evidenceAtomIds: deficitEvidenceAtomIds,
        reason:
          "Positive weakside or tradeoff evidence makes lane_stability ownership too strong.",
        score: 0.2,
        suppressedBy: "objective_trade",
        noCallReason: "weakside_or_tradeoff_possible",
      }),
    );
  }

  if (persistentDeficit) {
    episodes.push(
      buildDerivedEpisode({
        conceptId,
        episodeType: "lane_deficit_persisted",
        evidenceAtomIds: deficitEvidenceAtomIds,
        confidence: buildConfidence({
          score: 0.74,
          roleContextQuality: 0.8,
          reasons: ["Lane-relative deficit persisted across multiple checkpoints."],
        }),
      }),
    );
  }

  if (recovered) {
    const recoveredEvidenceAtomIds = unique(ownerGradeCheckpoints.flatMap(getLaneCheckpointEvidenceIds));
    const episode = buildDerivedEpisode({
      conceptId,
      episodeType: "lane_deficit_recovered",
      evidenceAtomIds: recoveredEvidenceAtomIds,
      confidence: buildConfidence({
        score: 0.56,
        roleContextQuality: 0.74,
        reasons: ["Lane-relative deficit later recovered or stopped meeting thresholds."],
      }),
    });

    episodes.push(episode);
    candidates.push(
      buildConceptCandidate({
        conceptId,
        status: "support_only",
        episodeIds: [episode.id],
        evidenceAtomIds: recoveredEvidenceAtomIds,
        secondaryConceptIds: ["early_economy"],
        reason: "Lane recovery is useful context, not lane_stability blame by itself.",
        score: 0.4,
      }),
    );
  }

  if (deficitCheckpoints.length === 0 && checkpoints.length > 0) {
    const evidenceAtomIds = unique(checkpoints.flatMap(getLaneCheckpointEvidenceIds));
    const episode = buildDerivedEpisode({
      conceptId,
      episodeType: "lane_stability_no_call",
      evidenceAtomIds,
      confidence: buildConfidence({
        score: 0.2,
        reasons: ["No lane-relative deficit met V1 thresholds."],
      }),
      noCallReason: "sample_too_small",
    });

    episodes.push(episode);
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "sample_too_small",
        evidenceAtomIds,
        context: "Lane checkpoint evidence did not support an owner-grade lane_stability call.",
      }),
    );
  }

  if (deficitCheckpoints.length > 0 && !firstDeathLedCollapse && !positiveTradeoff) {
    const ownerEpisodeIds = episodes
      .filter((episode) =>
        [
          "lane_checkpoint_deficit",
          "lane_opponent_checkpoint_gap",
          "lane_deficit_persisted",
        ].includes(episode.episodeType),
      )
      .map((episode) => episode.id);

    candidates.push(
      buildConceptCandidate({
        conceptId,
        episodeIds: ownerEpisodeIds,
        evidenceAtomIds: deficitEvidenceAtomIds,
        secondaryConceptIds: ["early_economy", "death_timing"],
        reason:
          "Reliable lane pairing plus lane-relative checkpoint deficit supports narrow V1 lane_stability ownership.",
        score: persistentDeficit ? 0.74 : 0.66,
        confidence: buildConfidence({
          score: persistentDeficit ? 0.74 : 0.66,
          roleContextQuality: 0.78,
          reasons: [
            persistentDeficit
              ? "Lane-relative deficit persisted across checkpoints."
              : "Single clean lane-relative deficit was present.",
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
      "death_timing_over_lane_stability_when_first_swing_is_death_led",
      "jungle_pressure_over_lane_stability_when_explicit_jungle_link_exists",
      "early_economy_over_lane_stability_when_pairing_is_uncertain",
    ],
  });
}
