import { describe, expect, it } from "vitest";

import {
  conceptEventLinkageKinds,
  defaultTeamShapeContext,
  fightJoinabilityStatuses,
  relativeStateClasses,
  stateWindowKinds,
  teamShapeTags,
  tradeAssessmentStatuses,
  unknownRelativeStateSnapshot,
  unknownSharedWindowAssessment,
  type SharedWindowAssessment,
  type StateWindowContext,
  type TeamShapeContext,
} from "./state-model";

describe("concept state model", () => {
  it("contains safe relative state classes", () => {
    expect(relativeStateClasses).toEqual(
      expect.arrayContaining([
        "ahead",
        "slight_ahead",
        "even",
        "slight_behind",
        "behind",
        "unknown",
      ]),
    );
  });

  it("supports team shape teammate distribution fields", () => {
    const context: TeamShapeContext = {
      alliedAheadCount: 1,
      alliedEvenCount: 2,
      alliedBehindCount: 2,
      isolatedAheadPlayer: true,
      isolatedBehindPlayer: false,
      unknownStateCount: 0,
      shapeTags: ["isolated_ahead_on_losing_team"],
      sourceEvidenceAtomIds: ["team_relative_state"],
    };

    expect(context.alliedAheadCount).toBe(1);
    expect(context.alliedEvenCount).toBe(2);
    expect(context.alliedBehindCount).toBe(2);
    expect(context.isolatedAheadPlayer).toBe(true);
    expect(context.isolatedBehindPlayer).toBe(false);
    expect(context.shapeTags).toContain("isolated_ahead_on_losing_team");
  });

  it("provides safe unknown defaults", () => {
    expect(unknownRelativeStateSnapshot.player).toBe("unknown");
    expect(unknownRelativeStateSnapshot.team).toBe("unknown");
    expect(defaultTeamShapeContext.unknownStateCount).toBe(5);
    expect(defaultTeamShapeContext.shapeTags).toEqual(["unknown"]);
    expect(unknownSharedWindowAssessment.eventLinkage).toBe("unknown");
  });

  it("supports player-vs-team state mismatch shapes", () => {
    expect(teamShapeTags).toEqual(
      expect.arrayContaining([
        "player_ahead_team_behind",
        "player_behind_team_ahead",
        "one_fed_player_on_losing_team",
        "one_weak_player_on_winning_team",
      ]),
    );
  });

  it("supports confirmed state windows without match scoring logic", () => {
    const window: StateWindowContext = {
      id: "state-window-1",
      kind: "confirmed_ahead_state",
      playerState: "ahead",
      teamState: "slight_behind",
      teamShape: {
        alliedAheadCount: 1,
        alliedEvenCount: 1,
        alliedBehindCount: 3,
        isolatedAheadPlayer: true,
        isolatedBehindPlayer: false,
        unknownStateCount: 0,
        shapeTags: ["player_ahead_team_behind", "one_fed_player_on_losing_team"],
        sourceEvidenceAtomIds: ["team_relative_state"],
      },
      sourceEvidenceAtomIds: ["player_relative_state", "team_relative_state"],
    };

    expect(stateWindowKinds).toContain("confirmed_ahead_state");
    expect(window.playerState).toBe("ahead");
    expect(window.teamState).toBe("slight_behind");
    expect(window.teamShape.shapeTags).toContain("player_ahead_team_behind");
  });

  it("can encode team-context-only versus player-linked negative distinctions", () => {
    const assessment: SharedWindowAssessment = {
      eventLinkage: "player_linked_negative_card",
      tradeStatus: "uncertain_trade",
      fightJoinability: "unknown_joinability",
      contestability: "contestability_unknown",
      sourceEvidenceAtomIds: ["fight_joinability", "trade_value"],
    };

    expect(conceptEventLinkageKinds).toContain("team_context_only");
    expect(conceptEventLinkageKinds).toContain("player_linked_negative_card");
    expect(tradeAssessmentStatuses).toContain("uncertain_trade");
    expect(fightJoinabilityStatuses).toContain("unknown_joinability");
    expect(assessment.eventLinkage).toBe("player_linked_negative_card");
  });
});
