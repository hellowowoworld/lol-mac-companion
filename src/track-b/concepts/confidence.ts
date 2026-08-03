export const confidenceLevels = ["low", "medium", "high", "no_call"] as const;

export type ConfidenceLevel = (typeof confidenceLevels)[number];

export interface ConfidenceBreakdown {
  label: ConfidenceLevel;
  score: number;
  evidenceQuality: number;
  sampleQuality?: number;
  timelineQuality?: number;
  roleContextQuality?: number;
  patchContextQuality?: number;
  reasons: string[];
}

export function clampConfidenceScore(score: number): number {
  if (!Number.isFinite(score)) {
    return 0;
  }

  return Math.max(0, Math.min(1, score));
}

export function confidenceLabelFromScore(score: number): ConfidenceLevel {
  const boundedScore = clampConfidenceScore(score);

  if (boundedScore >= 0.75) {
    return "high";
  }

  if (boundedScore >= 0.45) {
    return "medium";
  }

  return "low";
}
