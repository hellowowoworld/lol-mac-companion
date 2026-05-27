export type CoachingInsightScope =
  | "single_match"
  | "recent_trend"
  | "improvement_check";

export type CoachingInsightConfidence = "low" | "medium" | "high";

export type EvidenceBulletKind =
  | "measured_fact"
  | "derived_relation"
  | "history_context"
  | "manual_context"
  | "limitation";

export interface CoachingInsightEvidenceBullet {
  kind: EvidenceBulletKind;
  text: string;
  sourceSignalTitles?: string[];
}

export interface CoachingHypothesis {
  text: string;
  confidence: CoachingInsightConfidence;
  wouldStrengthen: string[];
  wouldWeaken: string[];
}

export interface CoachingInsightChain {
  chainType: string;
  links: CoachingInsightEvidenceBullet[];
  hypothesis: CoachingHypothesis;
  notToOverclaim: string[];
}

// MatchAnalysisSignal is raw/measured/internal. It should preserve exact signal
// facts and limitations for deterministic processing and debug surfaces.
// CoachingInsight is the user-facing interpretation layer that turns measured
// signals into cautious evidence, relations, and next-step framing.
// Hypotheses must never be presented as facts.
export interface CoachingInsight {
  id: string;
  title: string;
  scope: CoachingInsightScope;
  confidence: CoachingInsightConfidence;
  summary: string;
  evidence: CoachingInsightEvidenceBullet[];
  chain?: CoachingInsightChain;
  suggestedFocus?: {
    title: string;
    instruction: string;
    successCheck?: string;
  };
}
