import {
  buildConceptCandidate,
  buildConfidence,
  buildDerivedEpisode,
  buildDetectorEvidenceAtom,
  buildDetectorNoCall,
  buildDetectorRunResult,
} from "../core/detector.builders";
import {
  getTradeWindowEvidenceIds,
  getTradeWindows,
  isMajorObjectiveType,
  isMeaningfulTradeReturnKind,
  isObjectiveLossForPlayerTeam,
  isTradeReturnInsideWindow,
} from "../core/detector.utils";
import type { DerivedEpisode, EvidenceAtom } from "../../concepts/concept.types";
import type {
  ConceptCandidate,
  DetectorContext,
  DetectorNoCall,
  DetectorTradeWindow,
} from "../core/detector.types";

const conceptId = "objective_trade" as const;

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

function tradeWindowLabel(tradeWindow: DetectorTradeWindow): string {
  return `${tradeWindow.lostObjective.objectiveType} trade window`;
}

function buildTradeWindowAtom(tradeWindow: DetectorTradeWindow): EvidenceAtom {
  return buildDetectorEvidenceAtom({
    id: `objective-trade-window-${tradeWindow.id ?? tradeWindow.lostObjective.timestampSeconds}`,
    label: tradeWindowLabel(tradeWindow),
    source: "derived",
    confidence: "medium",
    value: {
      lostObjective: tradeWindow.lostObjective,
      returnTimestampSeconds: tradeWindow.returnTimestampSeconds,
      returnKind: tradeWindow.returnKind,
      returnValue: tradeWindow.returnValue,
      playerBehind: tradeWindow.playerBehind,
    },
  });
}

function isCleanMeaningfulTrade(tradeWindow: DetectorTradeWindow): boolean {
  return (
    isMajorObjectiveType(tradeWindow.lostObjective.objectiveType) &&
    isObjectiveLossForPlayerTeam(tradeWindow.lostObjective) &&
    tradeWindow.returnValue === "meaningful" &&
    isMeaningfulTradeReturnKind(tradeWindow.returnKind) &&
    isTradeReturnInsideWindow(
      tradeWindow.lostObjective.timestampSeconds,
      tradeWindow.returnTimestampSeconds,
    )
  );
}

export function detectObjectiveTradeConcept(context: DetectorContext) {
  const evidenceAtoms: EvidenceAtom[] = [];
  const episodes: DerivedEpisode[] = [];
  const candidates: ConceptCandidate[] = [];
  const noCalls: DetectorNoCall[] = [];
  const tradeWindows = getTradeWindows(context);

  if (tradeWindows.length === 0) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "explicit_event_link_missing",
        context: "Objective trade detector requires a normalized objective loss/trade window.",
      }),
    );
  }

  for (const tradeWindow of tradeWindows) {
    const evidenceAtomIds = unique(getTradeWindowEvidenceIds(tradeWindow));

    if (
      !isMajorObjectiveType(tradeWindow.lostObjective.objectiveType) ||
      !isObjectiveLossForPlayerTeam(tradeWindow.lostObjective)
    ) {
      continue;
    }

    evidenceAtoms.push(buildTradeWindowAtom(tradeWindow));

    if (tradeWindow.returnValue === "none") {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "trade_value_uncertain",
          evidenceAtomIds,
          context:
            "No-return objective losses should route elsewhere later, not become negative objective_trade ownership.",
        }),
      );
      continue;
    }

    if (tradeWindow.returnValue !== "meaningful") {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "trade_value_uncertain",
          evidenceAtomIds,
          context: "Objective trade return was minor, unknown, or otherwise not owner-grade.",
          debug: { returnValue: tradeWindow.returnValue, returnKind: tradeWindow.returnKind },
        }),
      );
      continue;
    }

    if (!isMeaningfulTradeReturnKind(tradeWindow.returnKind)) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "trade_value_uncertain",
          evidenceAtomIds,
          context:
            "Plate-only, farm-only, or unknown returns are not meaningful V1 objective_trade ownership.",
          debug: { returnKind: tradeWindow.returnKind },
        }),
      );
      continue;
    }

    if (
      !isTradeReturnInsideWindow(
        tradeWindow.lostObjective.timestampSeconds,
        tradeWindow.returnTimestampSeconds,
      )
    ) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "trade_value_uncertain",
          evidenceAtomIds,
          context: "Return happened outside the bounded objective trade window.",
          debug: {
            objectiveTimestampSeconds: tradeWindow.lostObjective.timestampSeconds,
            returnTimestampSeconds: tradeWindow.returnTimestampSeconds,
          },
        }),
      );
      continue;
    }

    if (!isCleanMeaningfulTrade(tradeWindow)) {
      continue;
    }

    const tradeEpisode = buildDerivedEpisode({
      conceptId,
      episodeType: "objective_trade_with_value",
      evidenceAtomIds,
      confidence: buildConfidence({
        score: 0.76,
        evidenceQuality: 0.82,
        reasons: ["Major objective loss had a timely meaningful return."],
      }),
      debug: { tradeWindow },
    });

    episodes.push(tradeEpisode);

    const ownerEpisodeIds = [tradeEpisode.id];

    if (tradeWindow.playerBehind) {
      const behindTradeEpisode = buildDerivedEpisode({
        conceptId,
        episodeType: "trade_while_behind_positive",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.66,
          reasons: ["Meaningful return occurred while behind."],
        }),
        debug: { tradeWindow },
      });

      episodes.push(behindTradeEpisode);
      ownerEpisodeIds.push(behindTradeEpisode.id);
    }

    candidates.push(
      buildConceptCandidate({
        conceptId,
        episodeIds: ownerEpisodeIds,
        evidenceAtomIds,
        secondaryConceptIds: ["objective_setup", "play_behind"],
        reason:
          "A clean, timely, meaningful return after a major objective loss supports positive objective_trade ownership.",
        score: 0.76,
        confidence: buildConfidence({
          score: 0.76,
          evidenceQuality: 0.84,
          reasons: ["Bounded trade window and meaningful return were both present."],
        }),
        debug: { suppressesBlameFor: ["objective_setup", "side_rotation"] },
      }),
    );

    for (const suppressedConceptId of ["objective_setup", "side_rotation"] as const) {
      candidates.push(
        buildConceptCandidate({
          conceptId: suppressedConceptId,
          status: "suppressed",
          episodeIds: [tradeEpisode.id],
          evidenceAtomIds,
          reason:
            "Clean objective trade evidence should suppress blame-oriented interpretation for this window.",
          score: 0.18,
          suppressedBy: conceptId,
          noCallReason: "stronger_owner_concept",
        }),
      );
    }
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
      "objective_trade_suppresses_objective_setup_blame",
      "side_rotation_defers_to_objective_trade_when_return_is_meaningful",
      "lead_conversion_defers_to_objective_trade_for_single_positive_trade",
    ],
  });
}
