import {
  buildConceptCandidate,
  buildConfidence,
  buildDerivedEpisode,
  buildDetectorNoCall,
  buildDetectorRunResult,
} from "../core/detector.builders";
import {
  findNextMajorObjectiveAfterDeath,
  getDeathContext,
  getDeathEvidenceIds,
  getObjectiveEvidenceIds,
  hasMeaningfulTrade,
  isLateDeath,
  isObjectiveLossForPlayerTeam,
  isPreObjectiveDeath,
  isSideRegionDeath,
} from "../core/detector.utils";
import type { DerivedEpisode } from "../../concepts/concept.types";
import type {
  ConceptCandidate,
  DetectorContext,
  DetectorNoCall,
} from "../core/detector.types";

const conceptId = "death_timing" as const;

export function detectDeathTimingConcept(context: DetectorContext) {
  const episodes: DerivedEpisode[] = [];
  const candidates: ConceptCandidate[] = [];
  const noCalls: DetectorNoCall[] = [];

  if (!context.match) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "malformed_match_flag",
        context: "Death timing detector requires a normalized match summary.",
      }),
    );
  }

  if (!context.timeline) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "timeline_quality_low",
        context: "Death timing detector requires normalized timeline death events.",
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

  if (deaths.length === 0) {
    noCalls.push(
      buildDetectorNoCall({
        conceptId,
        reason: "explicit_event_link_missing",
        context: "No bound player death events were available.",
      }),
    );
  }

  for (const death of deaths) {
    const deathContext = getDeathContext(context, death);
    const objective = findNextMajorObjectiveAfterDeath(context, death);
    const deathEvidenceAtomIds = [
      ...getDeathEvidenceIds(death),
      ...(deathContext?.evidenceAtomIds ?? []),
    ];
    const objectiveEvidenceAtomIds = objective ? getObjectiveEvidenceIds(objective) : [];
    const evidenceAtomIds = [...deathEvidenceAtomIds, ...objectiveEvidenceAtomIds];

    if (deathContext?.denseTeamfight) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "teamfight_positioning_requires_replay",
          evidenceAtomIds: deathEvidenceAtomIds,
          context:
            "Dense grouped fight ambiguity blocks a death-timing owner claim without replay context.",
          debug: { deathTimestampSeconds: death.timestampSeconds },
        }),
      );
      continue;
    }

    const meaningfulTrade = hasMeaningfulTrade(deathContext, objective);

    if (meaningfulTrade) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "death_with_favourable_trade",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.62,
          reasons: ["A visible favourable trade weakens death timing ownership."],
        }),
        noCallReason: "favourable_trade_contradiction",
        debug: { deathTimestampSeconds: death.timestampSeconds },
      });

      episodes.push(episode);
      candidates.push(
        buildConceptCandidate({
          conceptId,
          status: "suppressed",
          episodeIds: [episode.id],
          evidenceAtomIds,
          reason:
            "A favourable trade is present, so death timing should not own this episode.",
          score: 0.2,
          suppressedBy: "objective_trade",
          noCallReason: "favourable_trade_contradiction",
          contradictionReasons: ["favourable trade contradiction"],
        }),
      );
      continue;
    }

    if (isPreObjectiveDeath(death, objective)) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "pre_objective_death",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.68,
          reasons: ["Death occurred inside a supported pre-objective window."],
        }),
        debug: {
          deathTimestampSeconds: death.timestampSeconds,
          objectiveTimestampSeconds: objective?.timestampSeconds,
          objectiveType: objective?.objectiveType,
        },
      });

      episodes.push(episode);

      if (isObjectiveLossForPlayerTeam(objective)) {
        candidates.push(
          buildConceptCandidate({
            conceptId,
            status: "handoff",
            episodeIds: [episode.id],
            evidenceAtomIds,
            secondaryConceptIds: ["objective_setup"],
            reason:
              "Clean objective-linked death should be available to objective_setup as the stronger owner.",
            score: 0.48,
            handoffTo: "objective_setup",
            noCallReason: "stronger_owner_concept",
          }),
        );
      }
    }

    if (deathContext?.sideAssignmentUncertain && isSideRegionDeath(death, deathContext)) {
      noCalls.push(
        buildDetectorNoCall({
          conceptId,
          reason: "side_assignment_uncertain",
          evidenceAtomIds: deathEvidenceAtomIds,
          context:
            "Side-region death needs side assignment clarity before death_timing can own the side-specific explanation.",
        }),
      );
      continue;
    }

    if (isSideRegionDeath(death, deathContext) && deathContext?.isolated) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "isolated_side_death",
        evidenceAtomIds: deathEvidenceAtomIds,
        confidence: buildConfidence({
          score: 0.7,
          reasons: ["Isolated side-region death with no favourable trade."],
        }),
        debug: { deathTimestampSeconds: death.timestampSeconds, region: death.region },
      });

      episodes.push(episode);
      candidates.push(
        buildConceptCandidate({
          conceptId,
          episodeIds: [episode.id],
          evidenceAtomIds: deathEvidenceAtomIds,
          secondaryConceptIds: ["side_rotation"],
          reason:
            "Isolated side death is a narrow V1 death-timing owner candidate when no trade is visible.",
          score: 0.7,
        }),
      );
    }

    if (isLateDeath(death) && isObjectiveLossForPlayerTeam(objective)) {
      const episode = buildDerivedEpisode({
        conceptId,
        episodeType: "late_game_punish_death",
        evidenceAtomIds,
        confidence: buildConfidence({
          score: 0.72,
          reasons: ["Late death was followed by visible objective or structure loss."],
        }),
        debug: {
          deathTimestampSeconds: death.timestampSeconds,
          objectiveTimestampSeconds: objective?.timestampSeconds,
        },
      });

      episodes.push(episode);
      candidates.push(
        buildConceptCandidate({
          conceptId,
          episodeIds: [episode.id],
          evidenceAtomIds,
          secondaryConceptIds: ["objective_setup"],
          reason:
            "Late-game death with visible map loss and no trade is a death-timing owner candidate.",
          score: 0.72,
        }),
      );
    }

    if (!meaningfulTrade) {
      episodes.push(
        buildDerivedEpisode({
          conceptId,
          episodeType: "death_with_no_trade",
          evidenceAtomIds: deathEvidenceAtomIds,
          confidence: buildConfidence({
            score: 0.5,
            reasons: ["No favourable trade was supplied for this death event."],
          }),
          debug: { deathTimestampSeconds: death.timestampSeconds },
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
  });
}
