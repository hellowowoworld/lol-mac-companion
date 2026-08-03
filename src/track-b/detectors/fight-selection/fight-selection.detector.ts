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
  DetectorFightSelectionWindow,
  DetectorNoCall,
} from "../core/detector.types";

const conceptId = "fight_selection" as const;

function getFightEvidenceIds(window: DetectorFightSelectionWindow): string[] {
  return window.evidenceAtomIds ?? [window.id, "meaningful_fight_context", "fight_joinability"];
}

function isV1FightKind(window: DetectorFightSelectionWindow): boolean {
  return (
    window.fightKind === "objective" ||
    window.fightKind === "structure_defense" ||
    window.fightKind === "structure_siege"
  );
}

function isAbsentOrLate(window: DetectorFightSelectionWindow): boolean {
  return window.playerPresence === "absent" || window.playerPresence === "late";
}

function buildFightAtom(window: DetectorFightSelectionWindow): EvidenceAtom {
  return buildDetectorEvidenceAtom({
    id: `fight-selection-window-${window.id}`,
    label: "Meaningful fight attendance window",
    source: "derived",
    confidence: window.joinability === "joinable" ? "medium" : "low",
    value: {
      timestampSeconds: window.timestampSeconds,
      fightKind: window.fightKind,
      joinability: window.joinability,
      playerPresence: window.playerPresence,
      lowKpOnly: window.lowKpOnly,
      sideAssignmentStronger: window.sideAssignmentStronger,
      objectiveSetupStronger: window.objectiveSetupStronger,
      deathTimingStronger: window.deathTimingStronger,
      executionHeavy: window.executionHeavy,
    },
  });
}

export function detectFightSelectionConcept(context: DetectorContext) {
  const evidenceAtoms: EvidenceAtom[] = [];
  const episodes: DerivedEpisode[] = [];
  const candidates: ConceptCandidate[] = [];
  const noCalls: DetectorNoCall[] = [];
  const windows = context.fightSelectionWindows ?? [];

  if (windows.length === 0) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "fight_joinability_unknown",
        context: "fight_selection requires a meaningful fight attendance window.",
      }),
    );
  }

  for (const window of windows) {
    const evidenceAtomIds = getFightEvidenceIds(window);

    if (window.lowKpOnly) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "low_kp_only",
          evidenceAtomIds,
          context: "Low kill participation alone cannot own fight_selection.",
          debug: { window },
        }),
      );
      continue;
    }

    if (window.joinability === "unknown" || window.joinability === "not_joinable") {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "fight_joinability_unknown",
          evidenceAtomIds,
          context: "Fight joinability is not clean enough for V1 fight_selection ownership.",
          debug: { window },
        }),
      );
      continue;
    }

    evidenceAtoms.push(buildFightAtom(window));

    if (window.joinability === "replay_required" || window.executionHeavy || window.playerPresence === "present") {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "bad_fight_no_call",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.32,
          reasons: ["Fight outcome appears execution-heavy or replay-required."],
        }),
        noCallReason: "fight_execution_ambiguous",
        debug: { window },
      });

      episodes.push(episode);
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "fight_execution_ambiguous",
          evidenceAtomIds,
          context:
            "Player was present or fight execution is unresolved, so fight_selection should not own.",
          debug: { window },
        }),
      );
      continue;
    }

    if (window.legitimateSideTrade) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "legitimate_side_trade",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.58,
          reasons: ["Legitimate side trade weakens fight_selection ownership."],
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
          reason: "Legitimate trade makes fight_selection ownership too strong.",
          score: 0.24,
          suppressedBy: "objective_trade",
          noCallReason: "stronger_owner_concept",
        }),
      );
      continue;
    }

    const strongerOwner = window.sideAssignmentStronger
      ? "side_rotation"
      : window.objectiveSetupStronger
        ? "objective_setup"
        : window.deathTimingStronger
          ? "death_timing"
          : undefined;

    if (strongerOwner) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: window.playerPresence === "late" ? "late_rotation_to_fight" : "absent_from_meaningful_fight",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.5,
          reasons: ["Fight attendance context exists, but stronger owner was supplied."],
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
          reason: "Meaningful fight attendance should defer to the stronger supplied owner.",
          score: 0.34,
          handoffTo: strongerOwner,
          noCallReason: "stronger_owner_concept",
        }),
      );
      continue;
    }

    if (!isV1FightKind(window)) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "bad_fight_no_call",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.3,
          reasons: ["Generic skirmish fight is outside V1 fight_selection ownership."],
        }),
        noCallReason: "fight_joinability_unknown",
        debug: { window },
      });

      episodes.push(episode);
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "fight_joinability_unknown",
          evidenceAtomIds,
          context: "V1 fight_selection is objective/structure-fight centered only.",
          debug: { window },
        }),
      );
      continue;
    }

    if (!isAbsentOrLate(window)) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "fight_execution_ambiguous",
          evidenceAtomIds,
          context: "Player was not clearly absent or late from the meaningful fight.",
          debug: { window },
        }),
      );
      continue;
    }

    const episodeType = window.fightKind === "objective"
      ? "objective_fight_absence"
      : window.playerPresence === "late"
        ? "late_rotation_to_fight"
        : "absent_from_meaningful_fight";
    const episode = buildDerivedEpisode({
      conceptId,
      episodeType,
      evidenceAtomIds,
      confidence: buildConfidence({
        score: 0.7,
        evidenceQuality: 0.76,
        reasons: ["Joinable objective/structure fight had clear absence or lateness."],
      }),
      debug: { window },
    });

    episodes.push(episode);
    candidates.push(
      buildConceptCandidate({
        conceptId,
        episodeIds: [episode.id],
        evidenceAtomIds,
        secondaryConceptIds: ["objective_setup", "side_rotation"],
        reason:
          "Joinable objective/structure fight plus clear absence or lateness supports narrow V1 fight_selection ownership.",
        score: 0.7,
        confidence: buildConfidence({
          score: 0.7,
          evidenceQuality: 0.76,
          reasons: ["Fight mattered, was joinable, and absence/lateness was clear."],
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
      "side_rotation_over_fight_selection_when_assignment_is_primary",
      "objective_setup_over_fight_selection_when_readiness_is_primary",
      "death_timing_over_fight_selection_when_player_was_picked_first",
      "teamfight_positioning_requires_replay_for_execution_issues",
    ],
  });
}
