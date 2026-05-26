import type { CoachingSignalCategory } from "./coaching.types";

export type CoachingPlaybookEntry = {
  focusTitle: string;
  instruction: string;
  successCheck: string;
  singleMatchLabel: string;
  repeatedPatternLabel: string;
  forbiddenClaims: string[];
};

export const coachingPlaybook: Record<
  CoachingSignalCategory,
  CoachingPlaybookEntry
> = {
  deaths_caught: {
    focusTitle: "Reduce avoidable deaths",
    instruction:
      "For the next game, pause before entering fog, chasing past vision, or fighting while down resources.",
    successCheck: "Review deaths and count how many had vision or resource risk.",
    singleMatchLabel: "Death count signal",
    repeatedPatternLabel: "Recurring death count pattern",
    forbiddenClaims: [
      "Do not claim the player intentionally fed.",
      "Do not claim every death was avoidable.",
      "Do not claim death count proves decision quality by itself.",
    ],
  },
  objective_setup: {
    focusTitle: "Stay alive before objective setup",
    instruction:
      "For the next game, do not enter fog alone within 75 seconds of dragon, herald, or baron.",
    successCheck: "Track deaths within 75 seconds before major objectives.",
    singleMatchLabel: "Objective setup signal",
    repeatedPatternLabel: "Recurring objective setup pattern",
    forbiddenClaims: [
      "Do not claim a death caused the objective result.",
      "Do not claim team comms or hidden information were known.",
      "Do not claim the objective call was wrong from timing alone.",
    ],
  },
  farming_gold: {
    focusTitle: "Stabilize early economy",
    instruction:
      "For the next game, track your 10m and 15m farm/gold checkpoints and avoid low-value fights before first item timing.",
    successCheck: "Compare 10m and 15m farm/gold checkpoints after the game.",
    singleMatchLabel: "Economy checkpoint signal",
    repeatedPatternLabel: "Recurring economy checkpoint pattern",
    forbiddenClaims: [
      "Do not claim the player lost lane from economy values alone.",
      "Do not claim low economy explains the whole game.",
      "Do not ignore role, matchup, roams, recalls, or jungle/support context.",
    ],
  },
  map_awareness: {
    focusTitle: "Improve vision routine",
    instruction:
      "For the next game, place vision before pushing past river and reset with objective timers in mind.",
    successCheck: "Count pushes past river that had vision placed first.",
    singleMatchLabel: "Vision routine signal",
    repeatedPatternLabel: "Recurring vision routine pattern",
    forbiddenClaims: [
      "Do not equate vision score with map awareness.",
      "Do not claim ward placement quality from score alone.",
      "Do not claim the player ignored the map without replay evidence.",
    ],
  },
  teamfighting: {
    focusTitle: "Choose fights more selectively",
    instruction:
      "For the next game, join fights only when you can arrive on time and identify a clear target or cooldown advantage.",
    successCheck: "Review whether each joined fight had timing, target, or cooldown reason.",
    singleMatchLabel: "Fight participation signal",
    repeatedPatternLabel: "Recurring fight participation pattern",
    forbiddenClaims: [
      "Do not claim the player should join every fight.",
      "Do not claim low participation proves poor teamwork.",
      "Do not judge fight selection without timing and map context.",
    ],
  },
  positioning: {
    focusTitle: "Review positioning before fights",
    instruction:
      "For the next game, check whether a frontline or escape path exists before stepping forward.",
    successCheck: "Count fights where an escape path existed before committing.",
    singleMatchLabel: "Positioning signal",
    repeatedPatternLabel: "Recurring positioning pattern",
    forbiddenClaims: [
      "Do not claim exact positioning mistakes without replay evidence.",
      "Do not claim the player had no escape option from match data alone.",
      "Do not ignore champion role and team composition.",
    ],
  },
  champion_comfort: {
    focusTitle: "Prioritize comfort picks",
    instruction:
      "For the next game, choose a champion you can execute without spending attention on mechanics.",
    successCheck: "After the game, note whether mechanics distracted from map or fight choices.",
    singleMatchLabel: "Champion comfort signal",
    repeatedPatternLabel: "Recurring champion comfort pattern",
    forbiddenClaims: [
      "Do not claim the champion pick was wrong from one match.",
      "Do not claim champion mastery without broader history.",
      "Do not ignore matchup and team composition.",
    ],
  },
  tilt_focus: {
    focusTitle: "Protect focus between games",
    instruction:
      "For the next game, take a short reset before queueing if the last game felt frustrating or autopiloted.",
    successCheck: "Before queueing, rate focus and frustration in one sentence.",
    singleMatchLabel: "Focus state signal",
    repeatedPatternLabel: "Recurring focus state pattern",
    forbiddenClaims: [
      "Do not diagnose tilt from stats alone.",
      "Do not claim emotional state without manual context.",
      "Do not frame a reset as punishment.",
    ],
  },
  draft_matchup: {
    focusTitle: "Respect draft constraints",
    instruction:
      "For the next game, identify one matchup or composition constraint before deciding how aggressively to trade.",
    successCheck: "Name the main matchup or composition constraint before minions meet.",
    singleMatchLabel: "Draft matchup signal",
    repeatedPatternLabel: "Recurring draft matchup pattern",
    forbiddenClaims: [
      "Do not claim draft decided the game.",
      "Do not claim matchup knowledge without champion context.",
      "Do not ignore execution and map events.",
    ],
  },
  lane_head_to_head: {
    focusTitle: "Stabilize lane matchup",
    instruction:
      "For the next game, prioritize wave state and safe trading before forcing lane advantages.",
    successCheck: "Review whether trades followed wave state and cooldown advantages.",
    singleMatchLabel: "Lane matchup signal",
    repeatedPatternLabel: "Recurring lane matchup pattern",
    forbiddenClaims: [
      "Do not claim the player was outclassed from one lane result.",
      "Do not claim lane outcome without jungle and roam context.",
      "Do not treat matchup data as replay proof.",
    ],
  },
  jungle_interaction: {
    focusTitle: "Track jungle pressure",
    instruction:
      "For the next game, play the first 10 minutes around jungle information before committing forward.",
    successCheck: "At 10m, review whether forward moves considered jungle location.",
    singleMatchLabel: "Jungle pressure signal",
    repeatedPatternLabel: "Recurring jungle pressure pattern",
    forbiddenClaims: [
      "Do not claim jungle gap from limited data.",
      "Do not claim the player knew or should have known exact jungle location.",
      "Do not ignore lane state and objective timing.",
    ],
  },
  benchmark_delta: {
    focusTitle: "Return to personal baseline",
    instruction:
      "For the next game, focus on one metric that fell below your recent local baseline.",
    successCheck: "Compare the selected metric against the same local baseline after the game.",
    singleMatchLabel: "Personal benchmark signal",
    repeatedPatternLabel: "Recurring personal benchmark pattern",
    forbiddenClaims: [
      "Do not claim rank-wide weakness from local history.",
      "Do not claim a permanent skill issue from benchmark deltas.",
      "Do not treat small local samples as stable patterns.",
    ],
  },
  unknown: {
    focusTitle: "Focus on one measurable improvement",
    instruction:
      "For the next game, choose one trackable behavior and judge only that.",
    successCheck: "After the game, record whether the chosen behavior happened.",
    singleMatchLabel: "General coaching signal",
    repeatedPatternLabel: "Recurring general signal",
    forbiddenClaims: [
      "Do not infer hidden causes.",
      "Do not claim a repeated pattern without history evidence.",
      "Do not add advice that is not grounded in the signal.",
    ],
  },
};
