import type { LaneRole } from "./match-analysis.types";

export type CoachingSignalCategory =
  | "deaths_caught"
  | "farming_gold"
  | "objective_setup"
  | "map_awareness"
  | "teamfighting"
  | "positioning"
  | "champion_comfort"
  | "tilt_focus"
  | "draft_matchup"
  | "jungle_interaction"
  | "lane_head_to_head"
  | "benchmark_delta"
  | "unknown";

export type CoachingEvidenceSource =
  | "match_data"
  | "timeline"
  | "manual_context"
  | "video"
  | "history"
  | "benchmark";

export type CoachingConfidence = "low" | "medium" | "high";

export interface CoachingEvidence {
  source: CoachingEvidenceSource;
  label: string;
  detail: string;
  matchId?: string;
  timestamp?: string;
  relatedChampion?: string;
  relatedRole?: LaneRole;
}

export interface MatchAnalysisSignal {
  category: CoachingSignalCategory;
  title: string;
  summary: string;
  evidence: CoachingEvidence[];
  confidence: CoachingConfidence;
  severity: "minor" | "moderate" | "major";
  dataLimitations?: string[];
}

export interface NextGameFocus {
  title: string;
  instruction: string;
  duration: "next_game" | "next_3_games" | "this_session";
  successCheck?: string;
}

export interface CoachingClarificationQuestion {
  question: string;
  options: string[];
  optional: boolean;
}

export interface CoachingReview {
  id: string;
  createdAt: string;
  matchId?: string;
  detectedPattern: MatchAnalysisSignal;
  supportingSignals: MatchAnalysisSignal[];
  nextGameFocus: NextGameFocus;
  optionalClarification?: CoachingClarificationQuestion;
  whatNotToOverclaim: string[];
}
