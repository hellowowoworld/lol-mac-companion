import { useEffect, useState } from "react";
import type { CSSProperties } from "react";

import { CoachingReviewPreview } from "../coaching/components/CoachingReviewPreview";
import { buildDeterministicCoachingReview } from "../coaching/coaching.review";
import { ImportLab } from "../matches/components/ImportLab";
import { loadImportedMatchBundles } from "../matches/match-import.storage";
import type { ImportedMatchSignalBundle } from "../matches/match-import.service";
import { loadReviewRecords } from "../review/review.storage";
import type { PostGameReviewRecord } from "../review/review.storage";
import type {
  ConfidenceLevel,
  MentalState,
  NextGameFocus,
  ReflectionProblem,
} from "../review/review.types";

type TrendCard = {
  title: string;
  value: string;
  detail: string;
};

type CountableValue =
  | ConfidenceLevel
  | MentalState
  | NextGameFocus
  | ReflectionProblem
  | "not_provided";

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

const confidenceLabels: Record<ConfidenceLevel | "not_provided", string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  not_provided: "Not provided",
};

const mentalStateLabels: Record<MentalState | "not_provided", string> = {
  good: "Good",
  fine: "Fine",
  frustrated: "Frustrated",
  autopilot: "Autopilot",
  not_provided: "Not provided",
};

const futureObjectiveSignals = [
  "Deeper head-to-head lane and jungle context",
  "Richer objective setup timing",
  "Rank/global benchmark comparisons later",
  "Session-level coaching trends",
  "Video/replay review later",
];
const importedMatchesUpdatedEventName =
  "lol-companion:imported-matches-updated";

const styles = {
  page: {
    display: "grid",
    gap: "22px",
    width: "100%",
  },
  header: {
    display: "grid",
    gap: "8px",
  },
  eyebrow: {
    margin: 0,
    color: "#f8d488",
    fontSize: "0.78rem",
    fontWeight: 800,
    textTransform: "uppercase",
  },
  title: {
    margin: 0,
    color: "#f5f7fb",
    fontSize: "2rem",
    lineHeight: 1.1,
  },
  intro: {
    margin: 0,
    maxWidth: "720px",
    color: "var(--text-muted)",
    lineHeight: 1.55,
  },
  sectionHeader: {
    display: "grid",
    gap: "8px",
  },
  sectionTitle: {
    margin: 0,
    color: "#f5f7fb",
    fontSize: "1.35rem",
    lineHeight: 1.2,
  },
  metricBar: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
  },
  metricPill: {
    width: "fit-content",
    border: "1px solid rgba(248, 212, 136, 0.28)",
    borderRadius: "999px",
    color: "#ffe0a1",
    fontSize: "0.84rem",
    fontWeight: 800,
    padding: "7px 11px",
    background: "rgba(217, 164, 65, 0.1)",
  },
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "14px",
  },
  card: {
    display: "grid",
    gap: "12px",
    alignContent: "start",
    minHeight: "170px",
    padding: "18px",
    border: "1px solid var(--panel-border)",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.035)",
  },
  cardTitle: {
    margin: 0,
    color: "#f5f7fb",
    fontSize: "1.05rem",
    lineHeight: 1.25,
  },
  cardValue: {
    margin: 0,
    color: "#ffe0a1",
    fontSize: "1.15rem",
    fontWeight: 800,
    lineHeight: 1.3,
  },
  cardDescription: {
    margin: 0,
    color: "var(--text-muted)",
    lineHeight: 1.5,
  },
  status: {
    width: "fit-content",
    border: "1px solid rgba(248, 212, 136, 0.28)",
    borderRadius: "999px",
    color: "#ffe0a1",
    fontSize: "0.8rem",
    fontWeight: 800,
    padding: "6px 10px",
    background: "rgba(217, 164, 65, 0.1)",
  },
  note: {
    margin: 0,
    padding: "16px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.02)",
    color: "var(--text-muted)",
    lineHeight: 1.55,
  },
  lowConfidenceNote: {
    margin: 0,
    padding: "16px",
    border: "1px solid rgba(248, 212, 136, 0.22)",
    borderRadius: "8px",
    background: "rgba(217, 164, 65, 0.08)",
    color: "#ffe0a1",
    lineHeight: 1.55,
  },
  emptyState: {
    display: "grid",
    gap: "10px",
    padding: "18px",
    border: "1px solid var(--panel-border)",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.035)",
  },
  emptyTitle: {
    margin: 0,
    color: "#f5f7fb",
    fontSize: "1.1rem",
    lineHeight: 1.3,
  },
  setupCard: {
    display: "grid",
    gap: "12px",
    padding: "18px",
    border: "1px solid rgba(248, 212, 136, 0.24)",
    borderRadius: "8px",
    background: "rgba(217, 164, 65, 0.075)",
  },
  setupActions: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "10px",
  },
  primaryButton: {
    width: "fit-content",
    minHeight: "42px",
    border: "1px solid rgba(248, 212, 136, 0.38)",
    borderRadius: "8px",
    background: "rgba(217, 164, 65, 0.16)",
    color: "#ffe0a1",
    cursor: "pointer",
    fontWeight: 800,
    padding: "0 14px",
  },
  futureCard: {
    display: "grid",
    gap: "10px",
    padding: "16px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.02)",
  },
  futureTitle: {
    margin: 0,
    color: "#dde5f0",
    fontSize: "1rem",
    lineHeight: 1.3,
  },
  futureList: {
    display: "grid",
    gap: "8px",
    margin: 0,
    paddingLeft: "20px",
    color: "var(--text-muted)",
    lineHeight: 1.5,
  },
  devSection: {
    display: "grid",
    gap: "14px",
    padding: "16px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.02)",
  },
  devSummary: {
    cursor: "pointer",
    color: "#f5f7fb",
    fontSize: "1.08rem",
    fontWeight: 800,
    lineHeight: 1.3,
  },
  devDetailsBody: {
    display: "grid",
    gap: "14px",
    marginTop: "14px",
  },
} satisfies Record<string, CSSProperties>;

function countValues<TValue extends CountableValue>(
  values: TValue[],
): Map<TValue, number> {
  return values.reduce((counts, value) => {
    counts.set(value, (counts.get(value) ?? 0) + 1);
    return counts;
  }, new Map<TValue, number>());
}

function getMostCommonValue<TValue extends CountableValue>(
  values: TValue[],
): { value: TValue; count: number } | null {
  const counts = countValues(values);
  let mostCommon: { value: TValue; count: number } | null = null;

  counts.forEach((count, value) => {
    if (!mostCommon || count > mostCommon.count) {
      mostCommon = { value, count };
    }
  });

  return mostCommon;
}

function formatDistribution<TValue extends CountableValue>(
  values: TValue[],
  labels: Record<TValue, string>,
): string {
  const counts = countValues(values);
  return Array.from(counts.entries())
    .map(([value, count]) => `${labels[value]}: ${count}`)
    .join(", ");
}

function buildTrendCards(records: PostGameReviewRecord[]): TrendCard[] {
  const mainProblems = records.map((record) => record.reflection.mainProblem);
  const nextGameFocuses = records.map(
    (record) => record.reflection.nextGameFocus,
  );
  const confidenceValues = records.map(
    (record) => record.reflection.championConfidence ?? "not_provided",
  );
  const mentalStateValues = records.map(
    (record) => record.reflection.preQueueMentalState ?? "not_provided",
  );

  const mostCommonProblem = getMostCommonValue(mainProblems);
  const mostCommonFocus = getMostCommonValue(nextGameFocuses);

  return [
    {
      title: "Most common self-reported main problem",
      value: mostCommonProblem
        ? problemLabels[mostCommonProblem.value]
        : "No manual problem data",
      detail: mostCommonProblem
        ? `${mostCommonProblem.count} of ${records.length} stored reviews`
        : "Submit reviews to start seeing a pattern.",
    },
    {
      title: "Most common next-game focus",
      value: mostCommonFocus
        ? focusLabels[mostCommonFocus.value]
        : "No manual focus data",
      detail: mostCommonFocus
        ? `${mostCommonFocus.count} of ${records.length} stored reviews`
        : "Submit reviews to start seeing a pattern.",
    },
    {
      title: "Champion confidence distribution",
      value: formatDistribution(confidenceValues, confidenceLabels),
      detail: "Based on optional self-reported confidence.",
    },
    {
      title: "Mental/pre-queue state distribution",
      value: formatDistribution(mentalStateValues, mentalStateLabels),
      detail: "Based on optional self-reported mental state.",
    },
  ];
}

export function TrendsPage() {
  const [records, setRecords] = useState<PostGameReviewRecord[]>([]);
  const [importedMatchBundles, setImportedMatchBundles] = useState<
    ImportedMatchSignalBundle[]
  >([]);
  const [isImportLabOpen, setIsImportLabOpen] = useState(false);

  useEffect(() => {
    setRecords(loadReviewRecords());
    setImportedMatchBundles(loadImportedMatchBundles());
  }, []);

  useEffect(() => {
    function handleImportedMatchesUpdated() {
      setImportedMatchBundles(loadImportedMatchBundles());
    }

    window.addEventListener(
      importedMatchesUpdatedEventName,
      handleImportedMatchesUpdated,
    );

    return () => {
      window.removeEventListener(
        importedMatchesUpdatedEventName,
        handleImportedMatchesUpdated,
      );
    };
  }, []);

  const hasStoredRecords = records.length > 0;
  const hasEnoughRecordsForWeakTrends = records.length >= 2;
  const trendCards = hasEnoughRecordsForWeakTrends
    ? buildTrendCards(records)
    : [];
  const latestImportedBundle = importedMatchBundles[0];
  const latestImportedReview = latestImportedBundle
    ? buildDeterministicCoachingReview({
        matchId: latestImportedBundle.matchId ?? undefined,
        signals: latestImportedBundle.signals,
      })
    : null;
  const shouldShowImportSetup = importedMatchBundles.length < 3;

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <p style={styles.eyebrow}>Track B</p>
        <h1 style={styles.title}>Trends</h1>
        <p style={styles.intro}>
          Evidence-based review previews from imported Riot matches, with
          manual reflections kept as a low-confidence fallback while the
          coaching loop is still early.
        </p>
      </header>

      <section aria-labelledby="latest-imported-review-title">
        <header style={styles.sectionHeader}>
          <h2 id="latest-imported-review-title" style={styles.sectionTitle}>
            Latest imported review
          </h2>
          <p style={styles.cardDescription}>
            Product-facing preview from the most recent locally imported Riot
            match.
          </p>
        </header>

        {latestImportedBundle ? (
          <div style={{ display: "grid", gap: "14px", marginTop: "14px" }}>
            <div style={styles.metricBar}>
              <span style={styles.metricPill}>
                Champion:{" "}
                {latestImportedBundle.match?.player.championName ?? "Unknown"}
              </span>
              <span style={styles.metricPill}>
                Role: {latestImportedBundle.match?.player.role ?? "Unknown"}
              </span>
              <span style={styles.metricPill}>
                Result:{" "}
                {latestImportedBundle.match?.player.result ?? "Unknown"}
              </span>
              <span style={styles.metricPill}>
                Match ID: {latestImportedBundle.matchId ?? "Unknown"}
              </span>
            </div>
            <CoachingReviewPreview
              review={latestImportedReview}
              variant="product"
            />
          </div>
        ) : (
          <article style={styles.emptyState}>
            <h2 style={styles.emptyTitle}>No imported review yet</h2>
            <p style={styles.cardDescription}>
              Import a recent Riot match to generate an evidence-based review.
            </p>
          </article>
        )}
      </section>

      {shouldShowImportSetup ? (
        <article
          style={styles.setupCard}
          aria-label="Import recent matches setup"
        >
          <h2 style={styles.emptyTitle}>
            Import recent matches to personalize coaching
          </h2>
          <p style={styles.cardDescription}>
            Importing recent Riot matches enables local personal benchmarks and
            gives reviews real match evidence. For now, the Riot ID form lives
            in Developer/prototype tools below.
          </p>
          <div style={styles.setupActions}>
            <button
              type="button"
              style={styles.primaryButton}
              onClick={() => setIsImportLabOpen(true)}
            >
              Import last 10 matches
            </button>
            <span style={styles.status}>
              Imported matches: {importedMatchBundles.length}
            </span>
          </div>
        </article>
      ) : null}

      <section aria-labelledby="manual-trends-title">
        <header style={styles.sectionHeader}>
          <h2 id="manual-trends-title" style={styles.sectionTitle}>
            Manual reflection trends
          </h2>
          <p style={styles.lowConfidenceNote}>
            Manual reflection trends are a low-confidence fallback. They come
            only from what you typed after games, not objective performance
            analysis.
          </p>
          <div style={styles.metricBar}>
            <span style={styles.metricPill}>
              Total stored reviews: {records.length}
            </span>
          </div>
        </header>
      </section>

      {!hasEnoughRecordsForWeakTrends ? (
        <article style={styles.emptyState} aria-label="Not enough trend data">
          <h2 style={styles.emptyTitle}>
            Not enough manual review history yet
          </h2>
          <p style={styles.cardDescription}>
            At least 2-3 reviews are needed for even weak manual trends.
            {hasStoredRecords
              ? " Add a few more reflections before treating any pattern as meaningful."
              : " Submit post-game reflections to start building a local history."}
          </p>
        </article>
      ) : (
        <section style={styles.cardGrid} aria-label="Manual trend cards">
          {trendCards.map((trend) => (
            <article key={trend.title} style={styles.card}>
              <h2 style={styles.cardTitle}>{trend.title}</h2>
              <p style={styles.cardValue}>{trend.value}</p>
              <p style={styles.cardDescription}>{trend.detail}</p>
              <span style={styles.status}>Manual reflection data</span>
            </article>
          ))}
        </section>
      )}

      <aside style={styles.futureCard} aria-label="Future coaching signals">
        <h2 style={styles.futureTitle}>Future coaching signals</h2>
        <ul style={styles.futureList}>
          {futureObjectiveSignals.map((signal) => (
            <li key={signal}>{signal}</li>
          ))}
        </ul>
      </aside>

      <details
        style={styles.devSection}
        open={isImportLabOpen}
        onToggle={(event) =>
          setIsImportLabOpen(event.currentTarget.open)
        }
      >
        <summary style={styles.devSummary}>
          Developer/prototype tools
        </summary>
        <div style={styles.devDetailsBody}>
          <p style={styles.cardDescription}>
            Dev-only Track B prototype tooling for Riot import, local benchmark
            visibility, and generated signal inspection.
          </p>
          <ImportLab />
        </div>
      </details>

      <p style={styles.note}>
        Current coaching is deterministic and evidence-based. It uses imported
        match data, local benchmark history when available, and manual
        reflections as fallback context; replay review and generated coaching
        prose are still future work.
      </p>
    </main>
  );
}
