export const trendLabels = [
  "single_match",
  "recent_trend",
  "stubborn_issue",
  "improvement_check",
  "connected_issue",
] as const;

export type TrendLabel = (typeof trendLabels)[number];
