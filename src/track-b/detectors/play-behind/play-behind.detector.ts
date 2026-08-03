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
  DetectorStateWindow,
} from "../core/detector.types";

const conceptId = "play_behind" as const;

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

function isConfirmedBehindWindow(window: DetectorStateWindow): boolean {
  return window.kind === "confirmed_behind_state";
}

function getStateWindowEvidenceIds(window: DetectorStateWindow): string[] {
  return window.evidenceAtomIds ?? [window.id, "behind_state_window"];
}

function hasLaterWindowSignals(window: DetectorStateWindow): boolean {
  return (
    (window.playerLinkedNegativeEvents ?? 0) > 0 ||
    (window.noReturnPunishEvents ?? 0) > 0 ||
    (window.stabilizationSignals ?? 0) > 0 ||
    (window.meaningfulTradeSignals ?? 0) > 0
  );
}

function buildStateWindowAtom(window: DetectorStateWindow): EvidenceAtom {
  return buildDetectorEvidenceAtom({
    id: `play-behind-state-window-${window.id}`,
    label: "Confirmed behind-state window",
    source: "derived",
    confidence: "medium",
    value: {
      kind: window.kind,
      playerState: window.playerState,
      teamState: window.teamState,
      startTimestampSeconds: window.startTimestampSeconds,
      endTimestampSeconds: window.endTimestampSeconds,
      playerLinkedNegativeEvents: window.playerLinkedNegativeEvents,
      noReturnPunishEvents: window.noReturnPunishEvents,
      stabilizationSignals: window.stabilizationSignals,
      meaningfulTradeSignals: window.meaningfulTradeSignals,
      initialDeficitOnly: window.initialDeficitOnly,
    },
  });
}

export function detectPlayBehindConcept(context: DetectorContext) {
  const evidenceAtoms: EvidenceAtom[] = [];
  const episodes: DerivedEpisode[] = [];
  const candidates: ConceptCandidate[] = [];
  const noCalls: DetectorNoCall[] = [];
  const behindWindows = (context.stateWindows ?? []).filter(isConfirmedBehindWindow);

  if (behindWindows.length === 0) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "confirmed_state_missing",
        context: "play_behind requires a confirmed behind-state window before ownership.",
      }),
    );
  }

  for (const window of behindWindows) {
    const evidenceAtomIds = unique(getStateWindowEvidenceIds(window));
    evidenceAtoms.push(buildStateWindowAtom(window));

    const stateEpisode = buildDerivedEpisode({
      conceptId,
      episodeType: "behind_state_at_checkpoint",
      evidenceAtomIds,
      confidence: buildConfidence({
        score: 0.62,
        evidenceQuality: 0.7,
        reasons: ["A confirmed behind-state window was supplied."],
      }),
      debug: { window },
    });

    episodes.push(stateEpisode);

    if (window.initialDeficitOnly) {
      candidates.push(
        buildConceptCandidate({
          conceptId,
          status: "handoff",
          episodeIds: [stateEpisode.id],
          evidenceAtomIds,
          secondaryConceptIds: [window.sourceConceptId ?? "early_economy"],
          reason:
            "Only the initial deficit cause is visible, so play_behind should defer to the initial-state concept.",
          score: 0.28,
          handoffTo: window.sourceConceptId ?? "early_economy",
          noCallReason: "stronger_owner_concept",
        }),
      );
      continue;
    }

    if (!hasLaterWindowSignals(window)) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "later_window_missing",
          evidenceAtomIds,
          context:
            "Behind state was confirmed, but no later stabilize, trade, or bleed window was supplied.",
        }),
      );
      continue;
    }

    if ((window.noReturnPunishEvents ?? 0) > 0 && (window.playerLinkedNegativeEvents ?? 0) === 0) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "player_link_missing_for_negative_card",
          evidenceAtomIds,
          context:
            "Negative play_behind ownership needs player-linked evidence, not only team-context bleed.",
          debug: { window },
        }),
      );
    }

    const supportEpisodeIds = [stateEpisode.id];

    if ((window.stabilizationSignals ?? 0) > 0) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "behind_stabilized",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.62,
          reasons: ["Later behind-state window included stabilization evidence."],
        }),
        debug: { window },
      });

      episodes.push(episode);
      supportEpisodeIds.push(episode.id);
    }

    if ((window.meaningfulTradeSignals ?? 0) > 0) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "trade_while_behind_positive",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.64,
          reasons: ["Behind-state window included meaningful trade evidence."],
        }),
        debug: { window },
      });

      episodes.push(episode);
      supportEpisodeIds.push(episode.id);
    }

    if ((window.stabilizationSignals ?? 0) > 0 || (window.meaningfulTradeSignals ?? 0) > 0) {
      candidates.push(
        buildConceptCandidate({
          conceptId,
          status: "support_only",
          episodeIds: supportEpisodeIds,
          evidenceAtomIds,
          secondaryConceptIds: ["objective_trade"],
          reason:
            "Stabilization or meaningful trade while behind is positive play_behind context, not blame by itself.",
          score: 0.44,
        }),
      );
    }

    if ((window.playerLinkedNegativeEvents ?? 0) > 0 && (window.noReturnPunishEvents ?? 0) > 0) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "behind_bleed_continued",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.7,
          evidenceQuality: 0.76,
          reasons: [
            "Confirmed behind-state window had player-linked later punish and no-return evidence.",
          ],
        }),
        debug: { window },
      });

      episodes.push(episode);
      candidates.push(
        buildConceptCandidate({
          conceptId,
          episodeIds: [stateEpisode.id, episode.id],
          evidenceAtomIds,
          secondaryConceptIds: ["death_timing", "objective_setup"],
          reason:
            "After a confirmed behind state, later player-linked punish with no return supports narrow V1 play_behind ownership.",
          score: 0.7,
          confidence: buildConfidence({
            score: 0.7,
            evidenceQuality: 0.76,
            reasons: ["Behind-state evidence and player-linked later-window evidence were both present."],
          }),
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
    conflictRuleIds: [
      "play_behind_requires_confirmed_behind_state",
      "early_economy_owns_when_only_initial_deficit_is_visible",
      "objective_trade_owns_when_positive_trade_is_the_main_story",
    ],
  });
}
