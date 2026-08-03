import {
  buildConceptCandidate,
  buildConfidence,
  buildDerivedEpisode,
  buildDetectorNoCall,
  buildDetectorRunResult,
} from "../core/detector.builders";
import {
  findNextMajorObjectiveAfterDeath,
  getDeathEvidenceIds,
  getObjectiveEvidenceIds,
  getObjectiveOutcomes,
  hasMeaningfulTrade,
  isMajorObjectiveType,
  isObjectiveLossForPlayerTeam,
  isPreObjectiveDeath,
} from "../core/detector.utils";
import type { DerivedEpisode } from "../../concepts/concept.types";
import type {
  ConceptCandidate,
  DetectorContext,
  DetectorNoCall,
  DetectorObjectiveOutcome,
} from "../core/detector.types";

const conceptId = "objective_setup" as const;

function isCleanNoTradeGive(objective: DetectorObjectiveOutcome): boolean {
  return (
    isMajorObjectiveType(objective.objectiveType) &&
    isObjectiveLossForPlayerTeam(objective) &&
    objective.tradeValue === "none" &&
    objective.contestability === "clean_contestable" &&
    (objective.playerPresence === "absent" || objective.playerPresence === "late")
  );
}

export function detectObjectiveSetupConcept(context: DetectorContext) {
  const episodes: DerivedEpisode[] = [];
  const candidates: ConceptCandidate[] = [];
  const noCalls: DetectorNoCall[] = [];

  if (!context.timeline) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "timeline_quality_low",
        context: "Objective setup detector requires normalized timeline objective events.",
      }),
    );

    return buildDetectorRunResult({
      conceptId,
      evidenceAtoms: [],
      relationEdges: [],
      episodes,
      candidates,
      noCalls,
    });
  }

  const deaths = context.timeline.playerTimeline.deaths;

  for (const death of deaths) {
    const objective = findNextMajorObjectiveAfterDeath(context, death);

    if (!objective || !isPreObjectiveDeath(death, objective)) {
      continue;
    }

    const deathEvidenceAtomIds = getDeathEvidenceIds(death);
    const objectiveEvidenceAtomIds = getObjectiveEvidenceIds(objective);
    const evidenceAtomIds = [...deathEvidenceAtomIds, ...objectiveEvidenceAtomIds];

    if (hasMeaningfulTrade(undefined, objective)) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "objective_traded_with_value",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.7,
          reasons: ["Meaningful trade suppresses objective setup blame."],
        }),
        noCallReason: "trade_value_uncertain",
      });

      episodes.push(episode);
      candidates.push(
        buildConceptCandidate({
          conceptId,
          status: "suppressed",
          episodeIds: [episode.id],
          evidenceAtomIds,
          reason:
            "A meaningful trade is present, so objective_setup should hand off to objective_trade.",
          score: 0.25,
          suppressedBy: "objective_trade",
          handoffTo: "objective_trade",
          noCallReason: "trade_value_uncertain",
        }),
      );
      continue;
    }

    if (objective.contestability === "ambiguous" || objective.contestability === "unknown") {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "contestability_unknown",
          evidenceAtomIds,
          context:
            "Objective setup cannot own when contestability is too ambiguous to separate failed setup from reasonable give.",
        }),
      );
      continue;
    }

    const preObjectiveEpisode = buildDerivedEpisode({
      conceptId,
      episodeType: "pre_objective_death",
      evidenceAtomIds,
      confidence: buildConfidence({
        score: 0.7,
        reasons: ["Player death occurred inside a clean pre-objective setup window."],
      }),
      debug: {
        deathTimestampSeconds: death.timestampSeconds,
        objectiveTimestampSeconds: objective.timestampSeconds,
      },
    });

    episodes.push(preObjectiveEpisode);

    if (isObjectiveLossForPlayerTeam(objective)) {
      const lossEpisode = buildDerivedEpisode({
        conceptId,
        episodeType: "objective_lost_after_death",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.72,
          reasons: ["Objective was lost after the pre-objective death."],
        }),
      });

      episodes.push(lossEpisode);
      candidates.push(
        buildConceptCandidate({
          conceptId,
          episodeIds: [preObjectiveEpisode.id, lossEpisode.id],
          evidenceAtomIds,
          secondaryConceptIds: ["death_timing"],
          reason:
            "Pre-objective death and subsequent objective loss form a narrow V1 objective_setup candidate.",
          score: 0.72,
        }),
      );
    }
  }

  for (const objective of getObjectiveOutcomes(context)) {
    if (!isMajorObjectiveType(objective.objectiveType) || !isObjectiveLossForPlayerTeam(objective)) {
      continue;
    }

    const evidenceAtomIds = getObjectiveEvidenceIds(objective);

    if (objective.tradeValue === "meaningful") {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "objective_traded_with_value",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.7,
          reasons: ["Meaningful objective trade suppresses failed-setup ownership."],
        }),
        noCallReason: "trade_value_uncertain",
      });

      episodes.push(episode);
      candidates.push(
        buildConceptCandidate({
          conceptId,
          status: "suppressed",
          episodeIds: [episode.id],
          evidenceAtomIds,
          reason:
            "Meaningful trade should suppress objective_setup and hand off to objective_trade.",
          score: 0.25,
          suppressedBy: "objective_trade",
          handoffTo: "objective_trade",
          noCallReason: "trade_value_uncertain",
        }),
      );
      continue;
    }

    if (objective.contestability === "ambiguous" || objective.contestability === "unknown") {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "contestability_unknown",
          evidenceAtomIds,
          context: "Objective give/loss has ambiguous contestability.",
        }),
      );
      continue;
    }

    if (objective.playerPresence === "unknown") {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "role_context_uncertain",
          evidenceAtomIds,
          context:
            "Presence/absence evidence is too weak to support objective setup ownership.",
        }),
      );
      continue;
    }

    if (isCleanNoTradeGive(objective)) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "objective_given_no_trade",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.68,
          reasons: ["Objective was cleanly contestable, lost/given, and no trade was visible."],
        }),
      });

      episodes.push(episode);
      candidates.push(
        buildConceptCandidate({
          conceptId,
          episodeIds: [episode.id],
          evidenceAtomIds,
          secondaryConceptIds: ["death_timing"],
          reason:
            "Clean no-trade objective give is a narrow V1 objective_setup owner candidate.",
          score: 0.68,
        }),
      );
    }
  }

  return buildDetectorRunResult({
    conceptId,
    evidenceAtoms: [],
    relationEdges: [],
    episodes,
    candidates,
    noCalls,
    conflictRuleIds: [
      "objective_trade_suppresses_objective_setup_blame",
      "objective_setup_over_death_timing_when_objective_link_is_strong",
    ],
  });
}
