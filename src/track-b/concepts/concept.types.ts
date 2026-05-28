export const conceptIds = [
  "death_timing",
  "objective_setup",
  "early_economy",
  "lane_stability",
  "vision_fog",
  "fight_selection",
  "lead_conversion",
  "champion_comfort",
  "jungle_pressure",
  "draft_matchup",
  "teamfight_positioning",
  "wave_state",
  "reset_tempo",
  "prio_pressure",
  "side_rotation",
  "objective_trade",
  "play_behind",
  "shutdown_handling",
  "team_sync",
  "focus_adherence",
  "session_quality",
] as const;

export type ConceptId = (typeof conceptIds)[number];

export type ConceptLayer = "gameplay" | "meta";

export type ConceptSurface = "primary" | "secondary_tag_only" | "deferred";

export type ConceptPhase = "v1" | "v1_5" | "v2" | "defer";

export interface ConceptDefinition {
  id: ConceptId;
  displayName: string;
  layer: ConceptLayer;
  description: string;
  surface: ConceptSurface;
  phase: ConceptPhase;
  requiredSignals: string[];
  supportingSignals: string[];
  weakeningSignals: string[];
  coachingFocusOptions: string[];
  forbiddenClaims: string[];
  notes?: string[];
}

export type EvidenceAtomKind =
  | "measured_fact"
  | "derived_episode"
  | "multi_game_trend"
  | "coaching_hypothesis"
  | "no_call";

export interface EvidenceAtom {
  id: string;
  kind: EvidenceAtomKind;
  label: string;
  source:
    | "match"
    | "timeline"
    | "history"
    | "manual"
    | "product_state"
    | "video"
    | "derived";
  value?: unknown;
  confidence?: "low" | "medium" | "high";
}

export interface ConceptEpisode {
  id: string;
  conceptId: ConceptId;
  secondaryConceptIds: ConceptId[];
  scope: "single_match" | "recent_trend" | "improvement_check" | "no_call";
  evidenceAtomIds: string[];
  confidence: "low" | "medium" | "high";
  nullReason?: string;
}

export interface RelationEdge {
  id: string;
  templateId: string;
  fromEvidenceAtomIds: string[];
  toConceptId: ConceptId;
  secondaryConceptIds: ConceptId[];
  confidenceDelta: number;
  blockedBy?: string[];
  contradictedBy?: string[];
}
