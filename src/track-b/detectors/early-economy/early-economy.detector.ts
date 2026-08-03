import {
  buildConceptCandidate,
  buildConfidence,
  buildDerivedEpisode,
  buildDetectorEvidenceAtom,
  buildDetectorNoCall,
  buildDetectorRunResult,
} from "../core/detector.builders";
import {
  checkpointHasComparableValues,
  getCheckpointDeficitDetails,
  getCheckpointEvidenceIds,
  getEconomyCheckpoints,
  hasRoleAwareCheckpointBaseline,
  isCheckpointDeficit,
  isSevereCheckpointDeficit,
} from "../core/detector.utils";
import type { DerivedEpisode, EvidenceAtom } from "../../concepts/concept.types";
import type {
  ConceptCandidate,
  DetectorContext,
  DetectorEconomyCheckpoint,
  DetectorNoCall,
} from "../core/detector.types";

const conceptId = "early_economy" as const;

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

function isSupportOrJungleRole(context: DetectorContext): boolean {
  return context.match?.player.role === "support" || context.match?.player.role === "jungle";
}

function hasEarlyDeathBeforeCheckpoint(context: DetectorContext, checkpointMinute: number): boolean {
  const checkpointTimestampSeconds = checkpointMinute * 60;

  return (
    context.timeline?.playerTimeline.deaths.some(
      (death) => death.timestampSeconds <= checkpointTimestampSeconds,
    ) ?? false
  );
}

function checkpointLabel(checkpoint: DetectorEconomyCheckpoint): string {
  return `${checkpoint.minute}m economy checkpoint`;
}

function buildCheckpointAtom(checkpoint: DetectorEconomyCheckpoint): EvidenceAtom {
  return buildDetectorEvidenceAtom({
    id: `early-economy-checkpoint-${checkpoint.minute}`,
    label: checkpointLabel(checkpoint),
    source: "timeline",
    confidence: hasRoleAwareCheckpointBaseline(checkpoint) ? "medium" : "low",
    value: {
      minute: checkpoint.minute,
      cs: checkpoint.cs,
      totalGold: checkpoint.totalGold,
      xp: checkpoint.xp,
      level: checkpoint.level,
      baselineCs: checkpoint.baselineCs,
      baselineGold: checkpoint.baselineGold,
      baselineXp: checkpoint.baselineXp,
      baselineLevel: checkpoint.baselineLevel,
      baselineScope: checkpoint.baselineScope,
      roleAwareBaseline: checkpoint.roleAwareBaseline,
    },
  });
}

export function detectEarlyEconomyConcept(context: DetectorContext) {
  const evidenceAtoms: EvidenceAtom[] = [];
  const episodes: DerivedEpisode[] = [];
  const candidates: ConceptCandidate[] = [];
  const noCalls: DetectorNoCall[] = [];

  const role = context.match?.player.role;

  if (!context.match || !role || role === "unknown") {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "role_context_uncertain",
        context: "Early economy detector requires a known player role.",
      }),
    );
  }

  const checkpoints = getEconomyCheckpoints(context).filter(checkpointHasComparableValues);

  if (checkpoints.length === 0) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "checkpoint_data_missing",
        context:
          "No comparable 10m/15m/20m economy checkpoints were available for early_economy.",
      }),
    );
  }

  const roleAwareCheckpoints = checkpoints.filter(hasRoleAwareCheckpointBaseline);

  if (checkpoints.length > 0 && roleAwareCheckpoints.length === 0) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: isSupportOrJungleRole(context)
          ? "role_aware_cohort_missing"
          : "comparable_benchmark_missing",
        evidenceAtomIds: checkpoints.flatMap(getCheckpointEvidenceIds),
        context:
          "Early economy ownership needs a role-aware personal or comparable checkpoint baseline.",
      }),
    );
  }

  for (const checkpoint of roleAwareCheckpoints) {
    evidenceAtoms.push(buildCheckpointAtom(checkpoint));
  }

  const deficitCheckpoints = roleAwareCheckpoints.filter(isCheckpointDeficit);
  const severeDeficitCheckpoints = deficitCheckpoints.filter(isSevereCheckpointDeficit);
  const deficitEvidenceAtomIds = unique(deficitCheckpoints.flatMap(getCheckpointEvidenceIds));
  const persistentDeficit = deficitCheckpoints.length >= 2;
  const severeDeficit = severeDeficitCheckpoints.length > 0;
  const positiveTradeoff = roleAwareCheckpoints.some(
    (checkpoint) => checkpoint.tradeoff === "meaningful",
  );
  const firstDeficit = deficitCheckpoints[0];
  const deathBeforeFirstDeficit = firstDeficit
    ? hasEarlyDeathBeforeCheckpoint(context, firstDeficit.minute)
    : false;

  for (const checkpoint of deficitCheckpoints) {
    const evidenceAtomIds = getCheckpointEvidenceIds(checkpoint);
    const deficitDetails = getCheckpointDeficitDetails(checkpoint);

    episodes.push(
      buildDerivedEpisode({
        conceptId,
        episodeType: "low_checkpoint_economy",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: isSevereCheckpointDeficit(checkpoint) ? 0.72 : 0.58,
          roleContextQuality: hasRoleAwareCheckpointBaseline(checkpoint) ? 0.8 : 0.35,
          reasons: [
            `${checkpoint.minute}m checkpoint trailed a role-aware baseline: ${deficitDetails.join(", ")}`,
          ],
        }),
        debug: { checkpoint, deficitDetails },
      }),
    );

    if (checkpoint.baselineScope && checkpoint.baselineScope !== "fallback") {
      episodes.push(
        buildDerivedEpisode({
          conceptId,
          episodeType: "below_personal_baseline",
          evidenceAtomIds,
          confidence: buildConfidence({
            score: 0.62,
            roleContextQuality: 0.8,
            reasons: [`Checkpoint used ${checkpoint.baselineScope} baseline evidence.`],
          }),
          debug: { checkpoint },
        }),
      );
    }
  }

  if (persistentDeficit) {
    episodes.push(
      buildDerivedEpisode({
        conceptId,
        episodeType: "economy_deficit_persisted",
        evidenceAtomIds: deficitEvidenceAtomIds,
        confidence: buildConfidence({
          score: 0.74,
          roleContextQuality: 0.82,
          reasons: ["Multiple role-aware checkpoints showed economy deficits."],
        }),
      }),
    );
  }

  if (deficitCheckpoints.length > 0 && roleAwareCheckpoints.length > deficitCheckpoints.length) {
    const recoveredEvidenceAtomIds = unique(roleAwareCheckpoints.flatMap(getCheckpointEvidenceIds));
    const episode = buildDerivedEpisode({
      conceptId,
      episodeType: "economy_recovered_after_deficit",
      evidenceAtomIds: recoveredEvidenceAtomIds,
      confidence: buildConfidence({
        score: 0.56,
        roleContextQuality: 0.76,
        reasons: ["A later checkpoint no longer met deficit thresholds."],
      }),
    });

    episodes.push(episode);
    candidates.push(
      buildConceptCandidate({
        conceptId,
        status: "support_only",
        episodeIds: [episode.id],
        evidenceAtomIds: recoveredEvidenceAtomIds,
        secondaryConceptIds: ["play_behind"],
        reason:
          "Recovery after an early deficit is positive context, not an early_economy blame owner by itself.",
        score: 0.38,
      }),
    );
  }

  if (positiveTradeoff && !persistentDeficit && !severeDeficit) {
    const episode = buildDerivedEpisode({
      conceptId,
      episodeType: "roam_tradeoff_positive",
      evidenceAtomIds: deficitEvidenceAtomIds,
      confidence: buildConfidence({
        score: 0.6,
        reasons: ["A concrete positive tradeoff weakens early economy ownership."],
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
          "A concrete positive tradeoff makes a single mild checkpoint dip too weak for early_economy ownership.",
        score: 0.2,
        suppressedBy: "objective_trade",
        noCallReason: "weakside_or_tradeoff_possible",
      }),
    );
  }

  if (deathBeforeFirstDeficit && !persistentDeficit) {
    const episode = buildDerivedEpisode({
      conceptId,
      episodeType: "death_broke_economy_window",
      evidenceAtomIds: deficitEvidenceAtomIds,
      confidence: buildConfidence({
        score: 0.52,
        reasons: ["A player death preceded the first economy checkpoint deficit."],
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
          "A death before the economy checkpoint should remain available to death_timing as the stronger explanation.",
        score: 0.36,
        handoffTo: "death_timing",
        noCallReason: "stronger_owner_concept",
      }),
    );
  }

  if (
    (persistentDeficit || severeDeficit) &&
    !(positiveTradeoff && !persistentDeficit && !severeDeficit) &&
    !(deathBeforeFirstDeficit && !persistentDeficit)
  ) {
    const ownerEpisodeIds = episodes
      .filter((episode) =>
        [
          "low_checkpoint_economy",
          "below_personal_baseline",
          "economy_deficit_persisted",
        ].includes(episode.episodeType),
      )
      .map((episode) => episode.id);

    candidates.push(
      buildConceptCandidate({
        conceptId,
        episodeIds: ownerEpisodeIds,
        evidenceAtomIds: deficitEvidenceAtomIds,
        secondaryConceptIds: ["play_behind", "death_timing"],
        reason:
          "Severe or persistent role-aware checkpoint deficits support narrow V1 early_economy ownership.",
        score: persistentDeficit && severeDeficit ? 0.78 : 0.7,
        confidence: buildConfidence({
          score: persistentDeficit && severeDeficit ? 0.78 : 0.7,
          roleContextQuality: 0.84,
          reasons: [
            persistentDeficit
              ? "Deficit persisted across multiple checkpoints."
              : "A severe role-aware checkpoint deficit was present.",
          ],
        }),
      }),
    );
  }

  if (deficitCheckpoints.length === 1 && !severeDeficit && !positiveTradeoff && !deathBeforeFirstDeficit) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "sample_too_small",
        evidenceAtomIds: deficitEvidenceAtomIds,
        context:
          "A single mild economy checkpoint dip is not enough for early_economy ownership.",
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
      "lane_stability_over_early_economy_when_lane_pairing_is_clean",
      "death_timing_over_early_economy_when_death_breaks_window",
      "objective_trade_suppresses_low_economy_tradeoff_blame",
    ],
  });
}
