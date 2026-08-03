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
  DetectorItemTimingWindow,
  DetectorNoCall,
} from "../core/detector.types";

const conceptId = "reset_tempo" as const;

function getItemTimingEvidenceIds(window: DetectorItemTimingWindow): string[] {
  return window.evidenceAtomIds ?? [window.id, "item_purchase_timing", "item_purchase_quality"];
}

function buildItemTimingAtom(window: DetectorItemTimingWindow): EvidenceAtom {
  return buildDetectorEvidenceAtom({
    id: `reset-tempo-window-${window.id}`,
    label: "Item timing window",
    source: "derived",
    confidence: window.itemEventQuality === "clean" ? "medium" : "low",
    value: {
      windowKind: window.windowKind,
      itemEventQuality: window.itemEventQuality,
      purchaseTimestampSeconds: window.purchaseTimestampSeconds,
      windowTimestampSeconds: window.windowTimestampSeconds,
      csNearEven: window.csNearEven,
      goldOrItemLag: window.goldOrItemLag,
      heldGoldTrusted: window.heldGoldTrusted,
      lowGenerationPrimary: window.lowGenerationPrimary,
      objectiveSetupStronger: window.objectiveSetupStronger,
    },
  });
}

function isOwnerGradeWindow(window: DetectorItemTimingWindow): boolean {
  if (window.itemEventQuality !== "clean") {
    return false;
  }

  if (window.lowGenerationPrimary || window.objectiveSetupStronger) {
    return false;
  }

  if (window.windowKind === "large_held_gold_before_fight") {
    return window.heldGoldTrusted === true;
  }

  if (window.windowKind === "near_even_cs_but_gold_lag") {
    return window.csNearEven === true && window.goldOrItemLag === true;
  }

  return (
    window.windowKind === "late_reset_missed_window" ||
    window.windowKind === "purchase_after_lost_objective"
  );
}

export function detectResetTempoConcept(context: DetectorContext) {
  const evidenceAtoms: EvidenceAtom[] = [];
  const episodes: DerivedEpisode[] = [];
  const candidates: ConceptCandidate[] = [];
  const noCalls: DetectorNoCall[] = [];
  const itemWindows = context.itemTimingWindows ?? [];

  if (itemWindows.length === 0) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "item_event_missing",
        context: "reset_tempo requires clean item-event timing evidence for V1 ownership.",
      }),
    );
  }

  for (const window of itemWindows) {
    const evidenceAtomIds = getItemTimingEvidenceIds(window);

    if (window.itemEventQuality === "missing") {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "item_event_missing",
          evidenceAtomIds,
          context: "Missing item-event timing blocks reset_tempo ownership.",
        }),
      );
      continue;
    }

    if (window.itemEventQuality === "anomalous") {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "item_event_anomaly",
          evidenceAtomIds,
          context: "Anomalous item-event timing blocks reset_tempo ownership.",
        }),
      );
      continue;
    }

    if (window.itemEventQuality === "untrusted") {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "held_gold_untrusted",
          evidenceAtomIds,
          context:
            "Untrusted held-gold or inferred spend timing cannot own reset_tempo in V1.",
        }),
      );
      continue;
    }

    evidenceAtoms.push(buildItemTimingAtom(window));

    if (window.lowGenerationPrimary) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "near_even_cs_but_gold_lag",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.46,
          reasons: ["Low generation appears stronger than spend timing."],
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
          secondaryConceptIds: ["early_economy"],
          reason:
            "Broader low-generation evidence should defer reset_tempo to early_economy.",
          score: 0.28,
          handoffTo: "early_economy",
          noCallReason: "stronger_owner_concept",
        }),
      );
      continue;
    }

    if (window.objectiveSetupStronger) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "late_reset_missed_window",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.5,
          reasons: ["Objective setup chain is stronger than reset timing."],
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
          secondaryConceptIds: ["objective_setup"],
          reason:
            "Objective readiness/setup evidence is stronger than reset_tempo for this window.",
          score: 0.32,
          handoffTo: "objective_setup",
          noCallReason: "stronger_owner_concept",
        }),
      );
      continue;
    }

    if (window.windowKind === "reset_before_objective_good") {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "reset_before_objective_good",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.54,
          reasons: ["Clean reset before objective is positive/supportive context."],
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
          reason: "Positive reset timing is support context, not a blame owner.",
          score: 0.38,
        }),
      );
      continue;
    }

    if (window.windowKind === "large_held_gold_before_fight" && !window.heldGoldTrusted) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "held_gold_untrusted",
          evidenceAtomIds,
          context:
            "Large held-gold inference is support-only unless trusted normalized evidence exists.",
        }),
      );
      continue;
    }

    if (!isOwnerGradeWindow(window)) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "item_event_anomaly",
          evidenceAtomIds,
          context: "Item timing window was not clean enough for V1 reset_tempo ownership.",
          debug: { window },
        }),
      );
      continue;
    }

    const episode = buildDerivedEpisode({
      conceptId,
      episodeType: window.windowKind,
      evidenceAtomIds,
      confidence: buildConfidence({
        score: window.windowKind === "near_even_cs_but_gold_lag" ? 0.68 : 0.72,
        evidenceQuality: 0.82,
        reasons: ["Clean item timing evidence supports reset_tempo ownership."],
      }),
      debug: { window },
    });

    episodes.push(episode);
    candidates.push(
      buildConceptCandidate({
        conceptId,
        episodeIds: [episode.id],
        evidenceAtomIds,
        secondaryConceptIds: ["early_economy", "objective_setup"],
        reason:
          "Clean item-event timing and window context support narrow V1 reset_tempo ownership.",
        score: window.windowKind === "near_even_cs_but_gold_lag" ? 0.68 : 0.72,
        confidence: buildConfidence({
          score: window.windowKind === "near_even_cs_but_gold_lag" ? 0.68 : 0.72,
          evidenceQuality: 0.82,
          reasons: ["Item-event quality gate passed."],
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
      "objective_setup_over_reset_tempo_when_readiness_chain_is_stronger",
      "early_economy_over_reset_tempo_when_generation_is_low",
      "team_sync_later_over_reset_tempo_when_team_alignment_is_stronger",
    ],
  });
}
