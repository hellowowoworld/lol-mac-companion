export const implementationStages = [
  "v1",
  "v1_5",
  "v2",
  "defer_avoid",
] as const;

export type ImplementationStage = (typeof implementationStages)[number];

export interface ImplementationBoundary {
  v1: string[];
  v1_5: string[];
  v2: string[];
  deferAvoid: string[];
}
