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
  DetectorSideRotationWindow,
} from "../core/detector.types";

const conceptId = "side_rotation" as const;

function getSideEvidenceIds(window: DetectorSideRotationWindow): string[] {
  return window.evidenceAtomIds ?? [window.id, "side_rotation_window", "side_assignment"];
}

function hasClearSideAssignment(window: DetectorSideRotationWindow): boolean {
  const confidenceOk =
    window.sideAssignmentConfidence === "high" || window.sideAssignmentConfidence === "medium";
  const positionOk = window.positionQuality === "high" || window.positionQuality === "medium";

  return confidenceOk && positionOk;
}

function isAbsentOrLate(window: DetectorSideRotationWindow): boolean {
  return window.playerPresence === "absent" || window.playerPresence === "late";
}

function buildSideWindowAtom(window: DetectorSideRotationWindow): EvidenceAtom {
  return buildDetectorEvidenceAtom({
    id: `side-rotation-window-${window.id}`,
    label: "Side rotation map window",
    source: "derived",
    confidence: hasClearSideAssignment(window) ? "medium" : "low",
    value: {
      timestampSeconds: window.timestampSeconds,
      sideAssignmentConfidence: window.sideAssignmentConfidence,
      positionQuality: window.positionQuality,
      meaningfulMapEvent: window.meaningfulMapEvent,
      playerPresence: window.playerPresence,
      tradeValue: window.tradeValue,
      tradeReturnKind: window.tradeReturnKind,
      objectiveImpossible: window.objectiveImpossible,
    },
  });
}

export function detectSideRotationConcept(context: DetectorContext) {
  const evidenceAtoms: EvidenceAtom[] = [];
  const episodes: DerivedEpisode[] = [];
  const candidates: ConceptCandidate[] = [];
  const noCalls: DetectorNoCall[] = [];
  const windows = context.sideRotationWindows ?? [];

  if (windows.length === 0) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "side_assignment_uncertain",
        context: "side_rotation requires a side assignment window with position quality.",
      }),
    );
  }

  for (const window of windows) {
    const evidenceAtomIds = getSideEvidenceIds(window);

    if (!hasClearSideAssignment(window)) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "side_assignment_uncertain",
          evidenceAtomIds,
          context: "Side assignment or position quality is too weak for V1 side_rotation ownership.",
          debug: { window },
        }),
      );
      continue;
    }

    evidenceAtoms.push(buildSideWindowAtom(window));

    if (window.tradeValue === "meaningful") {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "legitimate_side_trade",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.66,
          reasons: ["Meaningful side trade suppresses side_rotation blame."],
        }),
        noCallReason: "stronger_owner_concept",
        debug: { window },
      });

      episodes.push(episode);
      candidates.push(
        buildConceptCandidate({
          conceptId,
          status: "suppressed",
          episodeIds: [episode.id],
          evidenceAtomIds,
          secondaryConceptIds: ["objective_trade"],
          reason: "Meaningful trade should hand off side_rotation blame to objective_trade.",
          score: 0.22,
          suppressedBy: "objective_trade",
          handoffTo: "objective_trade",
          noCallReason: "stronger_owner_concept",
        }),
      );
      continue;
    }

    if (window.objectiveImpossible) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "objective_impossible",
          evidenceAtomIds,
          context: "Side rotation cannot own when the missed contest was not meaningfully possible.",
          debug: { window },
        }),
      );
      continue;
    }

    const strongerOwner = window.objectiveSetupStronger
      ? "objective_setup"
      : window.fightSelectionStronger
        ? "fight_selection"
        : window.deathTimingStronger || window.isolatedSideDeathOnly
          ? "death_timing"
          : window.playBehindPlausible
            ? "play_behind"
            : undefined;

    if (strongerOwner) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: window.playBehindPlausible ? "side_lane_overstay" : "side_absent_no_trade",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.5,
          reasons: ["Side context exists, but a stronger owner was supplied."],
        }),
        noCallReason: "stronger_owner_concept",
        debug: { window },
      });

      episodes.push(episode);
      candidates.push(
        buildConceptCandidate({
          conceptId,
          status: "handoff",
          episodeIds: [episode.id],
          evidenceAtomIds,
          secondaryConceptIds: [strongerOwner],
          reason: "Side assignment context should defer to the stronger supplied owner.",
          score: 0.32,
          handoffTo: strongerOwner,
          noCallReason: "stronger_owner_concept",
        }),
      );
      continue;
    }

    if (!window.meaningfulMapEvent || !isAbsentOrLate(window)) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: window.meaningfulMapEvent ? "fight_joinability_unknown" : "objective_link_too_weak",
          evidenceAtomIds,
          context:
            "V1 side_rotation needs a meaningful objective/structure-linked window and absent or late collapse.",
          debug: { window },
        }),
      );
      continue;
    }

    const sideEpisode = buildDerivedEpisode({
      conceptId,
      episodeType: window.playerPresence === "late" ? "side_lane_overstay" : "side_absent_no_trade",
      evidenceAtomIds,
      confidence: buildConfidence({
        score: 0.7,
        roleContextQuality: 0.76,
        reasons: ["Clear side assignment, missed map window, and no meaningful trade."],
      }),
      debug: { window },
    });

    episodes.push(sideEpisode);
    candidates.push(
      buildConceptCandidate({
        conceptId,
        episodeIds: [sideEpisode.id],
        evidenceAtomIds,
        secondaryConceptIds: ["objective_setup", "fight_selection"],
        reason:
          "Clear side assignment plus absent/late collapse at a meaningful no-trade map window supports narrow V1 side_rotation ownership.",
        score: 0.7,
        confidence: buildConfidence({
          score: 0.7,
          roleContextQuality: 0.76,
          reasons: ["Side assignment and no-trade gates passed."],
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
      "objective_trade_suppresses_side_rotation_when_return_is_meaningful",
      "objective_setup_over_side_rotation_when_setup_chain_is_stronger",
      "fight_selection_over_side_rotation_when_assignment_is_not_primary",
      "play_behind_over_side_rotation_when_side_farm_is_reasonable_deficit_line",
    ],
  });
}
