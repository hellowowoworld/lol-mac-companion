export type MatchResult = "win" | "loss";

export type GameFeel = "easy" | "competitive" | "hard" | "unplayable";

export type Role = "top" | "jungle" | "mid" | "adc" | "support";

export type ReflectionProblem =
  | "lane_trading"
  | "farming_gold"
  | "deaths_caught"
  | "map_awareness"
  | "objectives"
  | "teamfighting"
  | "positioning"
  | "champion_comfort"
  | "tilt_focus"
  | "not_sure";

export type NextGameFocus =
  | "safer_early"
  | "better_cs"
  | "fewer_deaths"
  | "watch_map"
  | "play_objectives"
  | "better_fights"
  | "simpler_champion"
  | "mental_reset"
  | "same_as_last";

export type ConfidenceLevel = "low" | "medium" | "high";

export type MentalState = "good" | "fine" | "frustrated" | "autopilot";

export interface PostGameReflection {
  id: string;
  createdAt: string;
  champion: string;
  role: Role;
  result: MatchResult;
  gameFeel: GameFeel;
  mainProblem: ReflectionProblem;
  nextGameFocus: NextGameFocus;
  championConfidence?: ConfidenceLevel;
  preQueueMentalState?: MentalState;
  whatWentWell?: string;
  whatWentWrong?: string;
  replayNote?: string;
}

export interface ReviewBlock {
  title: string;
  body: string;
}

export interface PostGameReview {
  reflectionId: string;
  generatedAt: string;
  mode: "manual_placeholder";
  summary: ReviewBlock[];
  takeaway: string;
  nextStep: string;
  disclaimer: string;
}
