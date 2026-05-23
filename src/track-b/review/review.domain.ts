import type {
  ConfidenceLevel,
  GameFeel,
  MentalState,
  NextGameFocus,
  PostGameReflection,
  PostGameReview,
  ReflectionProblem,
  Role,
} from "./review.types";

const roleLabels: Record<Role, string> = {
  top: "top",
  jungle: "jungle",
  mid: "mid",
  adc: "ADC",
  support: "support",
};

const gameFeelLabels: Record<GameFeel, string> = {
  easy: "easy",
  competitive: "competitive",
  hard: "hard",
  unplayable: "unplayable",
};

const problemLabels: Record<ReflectionProblem, string> = {
  lane_trading: "lane trading",
  farming_gold: "farming and gold",
  deaths_caught: "deaths from getting caught",
  map_awareness: "map awareness",
  objectives: "objective setup",
  teamfighting: "teamfighting",
  positioning: "positioning",
  champion_comfort: "champion comfort",
  tilt_focus: "tilt and focus",
  not_sure: "an unclear main problem",
};

const focusLabels: Record<NextGameFocus, string> = {
  safer_early: "play a safer early game",
  better_cs: "improve CS and gold income",
  fewer_deaths: "reduce avoidable deaths",
  watch_map: "check the map more often",
  play_objectives: "play around objectives",
  better_fights: "take cleaner fights",
  simpler_champion: "use a simpler champion plan",
  mental_reset: "reset mentally before queueing",
  same_as_last: "repeat the same focus",
};

const confidenceLabels: Record<ConfidenceLevel, string> = {
  low: "low champion confidence",
  medium: "medium champion confidence",
  high: "high champion confidence",
};

const mentalStateLabels: Record<MentalState, string> = {
  good: "a good mental state",
  fine: "a fine mental state",
  frustrated: "frustration",
  autopilot: "autopilot",
};

const nextStepInstructions: Record<NextGameFocus, string> = {
  safer_early: "give up low-value trades before your first reset",
  better_cs: "track the next two waves before trading",
  fewer_deaths: "pause before entering fog or chasing past vision",
  watch_map: "check the minimap before each wave decision",
  play_objectives: "plan your reset and lane push around the next objective",
  better_fights: "wait for a clear target or cooldown advantage before committing",
  simpler_champion: "choose a champion and plan that keeps your decisions simple",
  mental_reset: "take a short reset before queueing again",
  same_as_last: "keep the same focus and judge it after one more game",
};

function compactOptionalText(parts: string[]): string {
  return parts
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" ");
}

export function buildPlaceholderReview(
  reflection: PostGameReflection,
): PostGameReview {
  const champion = reflection.champion.trim() || "your champion";
  const resultText = reflection.result === "win" ? "a win" : "a loss";
  const problemText = problemLabels[reflection.mainProblem];
  const focusText = focusLabels[reflection.nextGameFocus];
  const readinessText = compactOptionalText([
    reflection.championConfidence
      ? `You noted ${confidenceLabels[reflection.championConfidence]}.`
      : "",
    reflection.preQueueMentalState
      ? `You queued in ${mentalStateLabels[reflection.preQueueMentalState]}.`
      : "",
  ]);
  const notesText = compactOptionalText([
    reflection.whatWentWell ? `Went well: ${reflection.whatWentWell}` : "",
    reflection.whatWentWrong ? `Went wrong: ${reflection.whatWentWrong}` : "",
    reflection.replayNote ? `Replay note: ${reflection.replayNote}` : "",
  ]);

  return {
    reflectionId: reflection.id,
    generatedAt: reflection.createdAt,
    mode: "manual_placeholder",
    summary: [
      {
        title: "Match snapshot",
        body: `${champion} ${roleLabels[reflection.role]} ended as ${resultText}, and you described the game as ${gameFeelLabels[reflection.gameFeel]}.`,
      },
      {
        title: "Review theme",
        body: `Your selected review theme is ${problemText}. This is based on your reflection, not external match data.`,
      },
      {
        title: "Next focus",
        body: `For the next game, focus on: ${focusText}.`,
      },
      ...(readinessText
        ? [
            {
              title: "Readiness",
              body: readinessText,
            },
          ]
        : []),
      ...(notesText
        ? [
            {
              title: "Player notes",
              body: notesText,
            },
          ]
        : []),
    ],
    takeaway: `The useful signal from this ${reflection.result} is your own read that ${problemText} mattered most.`,
    nextStep: `Next game: ${nextStepInstructions[reflection.nextGameFocus]}.`,
    disclaimer:
      "This placeholder review only uses the manual reflection. It does not analyze match history, replay files, Riot data, or live gameplay.",
  };
}
