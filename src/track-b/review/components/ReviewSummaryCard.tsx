import type { CSSProperties } from "react";

import type {
  ConfidenceLevel,
  GameFeel,
  MatchResult,
  MentalState,
  NextGameFocus,
  PostGameReflection,
  ReflectionProblem,
  Role,
} from "../review.types";

type ReviewSummaryCardProps = {
  reflection: PostGameReflection;
};

const roleLabels: Record<Role, string> = {
  top: "Top",
  jungle: "Jungle",
  mid: "Mid",
  adc: "ADC",
  support: "Support",
};

const resultLabels: Record<MatchResult, string> = {
  win: "Win",
  loss: "Loss",
};

const gameFeelLabels: Record<GameFeel, string> = {
  easy: "Easy",
  competitive: "Competitive",
  hard: "Hard",
  unplayable: "Unplayable",
};

const problemLabels: Record<ReflectionProblem, string> = {
  lane_trading: "Lane trading",
  farming_gold: "Farming and gold",
  deaths_caught: "Caught out",
  map_awareness: "Map awareness",
  objectives: "Objectives",
  teamfighting: "Teamfighting",
  positioning: "Positioning",
  champion_comfort: "Champion comfort",
  tilt_focus: "Tilt or focus",
  not_sure: "Not sure",
};

const focusLabels: Record<NextGameFocus, string> = {
  safer_early: "Safer early game",
  better_cs: "Better CS",
  fewer_deaths: "Fewer deaths",
  watch_map: "Watch map",
  play_objectives: "Play objectives",
  better_fights: "Better fights",
  simpler_champion: "Simpler champion",
  mental_reset: "Mental reset",
  same_as_last: "Same as last game",
};

const confidenceLabels: Record<ConfidenceLevel, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const mentalStateLabels: Record<MentalState, string> = {
  good: "Good",
  fine: "Fine",
  frustrated: "Frustrated",
  autopilot: "Autopilot",
};

const styles = {
  card: {
    display: "grid",
    gap: "14px",
    width: "100%",
    padding: "18px",
    border: "1px solid var(--panel-border)",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.035)",
  },
  header: {
    display: "grid",
    gap: "4px",
  },
  eyebrow: {
    margin: 0,
    color: "#f8d488",
    fontSize: "0.76rem",
    fontWeight: 800,
    textTransform: "uppercase",
  },
  title: {
    margin: 0,
    color: "#f5f7fb",
    fontSize: "1.12rem",
    lineHeight: 1.2,
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))",
    gap: "10px",
  },
  item: {
    display: "grid",
    gap: "4px",
    minWidth: 0,
    padding: "10px 12px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "8px",
    background: "rgba(10, 14, 22, 0.38)",
  },
  label: {
    color: "var(--text-muted)",
    fontSize: "0.76rem",
    fontWeight: 800,
    textTransform: "uppercase",
  },
  value: {
    color: "#f5f7fb",
    fontSize: "0.96rem",
    fontWeight: 800,
    overflowWrap: "anywhere",
  },
} satisfies Record<string, CSSProperties>;

type SummaryItem = {
  label: string;
  value: string;
};

export function ReviewSummaryCard(props: ReviewSummaryCardProps) {
  const { reflection } = props;
  const items: SummaryItem[] = [
    { label: "Champion", value: reflection.champion },
    { label: "Role", value: roleLabels[reflection.role] },
    { label: "Result", value: resultLabels[reflection.result] },
    { label: "Game feel", value: gameFeelLabels[reflection.gameFeel] },
    { label: "Main problem", value: problemLabels[reflection.mainProblem] },
    { label: "Next focus", value: focusLabels[reflection.nextGameFocus] },
    ...(reflection.championConfidence
      ? [
          {
            label: "Confidence",
            value: confidenceLabels[reflection.championConfidence],
          },
        ]
      : []),
    ...(reflection.preQueueMentalState
      ? [
          {
            label: "Mental state",
            value: mentalStateLabels[reflection.preQueueMentalState],
          },
        ]
      : []),
  ];

  return (
    <article style={styles.card} aria-labelledby="reflection-summary-title">
      <header style={styles.header}>
        <p style={styles.eyebrow}>Reflection</p>
        <h3 id="reflection-summary-title" style={styles.title}>
          Submitted game details
        </h3>
      </header>

      <dl style={styles.summaryGrid}>
        {items.map((item) => (
          <div key={item.label} style={styles.item}>
            <dt style={styles.label}>{item.label}</dt>
            <dd style={styles.value}>{item.value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
