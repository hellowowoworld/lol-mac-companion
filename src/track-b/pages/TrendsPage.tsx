import { useEffect, useState } from "react";
import type { CSSProperties, FormEvent } from "react";

import type { RiotPlatformRoute } from "../../core/providers/riot/riot.config";
import { getMockCoachingSignals } from "../coaching/mockMatchAnalysis";
import {
  buildChampionSpecificBenchmark,
  buildRecentPersonalBenchmark,
  buildRoleSpecificBenchmark,
} from "../matches/match-benchmarks";
import {
  importLatestMatchSignalBundleForRiotId,
  importRecentMatchSignalBundlesForRiotId,
} from "../matches/match-import.service";
import type {
  ImportedMatchSignalBundle,
  ImportRecentMatchSignalBundlesResult,
} from "../matches/match-import.service";
import { loadImportedMatchBundles } from "../matches/match-import.storage";
import {
  getMockRiotImportedMatchSummary,
  getMockRiotImportSignals,
} from "../matches/mockRiotImportSmoke";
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

type RiotSmokeStatus = "idle" | "loading" | "success" | "empty" | "error";
type RiotBatchImportStatus = "idle" | "loading" | "success" | "error";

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
  "Match import",
  "Head-to-head lane/jungle context",
  "Objective timing",
  "Benchmark comparisons",
  "Video/replay review later",
];

const riotPlatformOptions: RiotPlatformRoute[] = ["na1", "euw1", "eun1", "kr"];

const mockCoachingSignals = getMockCoachingSignals();
const mockRiotImportedMatch = getMockRiotImportedMatchSummary();
const mockRiotImportSignals = getMockRiotImportSignals();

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
  devPreview: {
    display: "grid",
    gap: "14px",
    padding: "16px",
    border: "1px dashed rgba(248, 212, 136, 0.35)",
    borderRadius: "8px",
    background: "rgba(217, 164, 65, 0.055)",
  },
  signalList: {
    display: "grid",
    gap: "10px",
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  signalCard: {
    display: "grid",
    gap: "8px",
    padding: "14px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "8px",
    background: "rgba(10, 14, 22, 0.38)",
  },
  signalMeta: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    color: "var(--text-muted)",
    fontSize: "0.86rem",
  },
  smokeForm: {
    display: "grid",
    gap: "12px",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "12px",
  },
  label: {
    display: "grid",
    gap: "6px",
    color: "#f5f7fb",
    fontWeight: 800,
  },
  labelText: {
    fontSize: "0.86rem",
  },
  input: {
    width: "100%",
    minHeight: "42px",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "8px",
    background: "rgba(10, 14, 22, 0.72)",
    color: "#f5f7fb",
    padding: "10px 12px",
    outline: "none",
  },
  button: {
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
  buttonDisabled: {
    cursor: "not-allowed",
    opacity: 0.62,
  },
  smokeResult: {
    margin: 0,
    color: "#f5f7fb",
    lineHeight: 1.5,
  },
  smokeError: {
    margin: 0,
    color: "#ffb4a8",
    lineHeight: 1.5,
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
  const [riotGameName, setRiotGameName] = useState("");
  const [riotTagLine, setRiotTagLine] = useState("");
  const [riotPlatformRoute, setRiotPlatformRoute] =
    useState<RiotPlatformRoute>("na1");
  const [riotSmokeStatus, setRiotSmokeStatus] =
    useState<RiotSmokeStatus>("idle");
  const [riotSmokeResult, setRiotSmokeResult] =
    useState<ImportedMatchSignalBundle | null>(null);
  const [riotSmokeError, setRiotSmokeError] = useState("");
  const [riotBatchImportStatus, setRiotBatchImportStatus] =
    useState<RiotBatchImportStatus>("idle");
  const [riotBatchImportResult, setRiotBatchImportResult] =
    useState<ImportRecentMatchSignalBundlesResult | null>(null);
  const [riotBatchImportError, setRiotBatchImportError] = useState("");

  useEffect(() => {
    setRecords(loadReviewRecords());
    setImportedMatchBundles(loadImportedMatchBundles());
  }, []);

  async function handleRiotSmokeSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRiotSmokeStatus("loading");
    setRiotSmokeResult(null);
    setRiotSmokeError("");

    try {
      const bundle = await importLatestMatchSignalBundleForRiotId({
        gameName: riotGameName,
        tagLine: riotTagLine,
        platformRoute: riotPlatformRoute,
      });

      if (!bundle.matchId || !bundle.match) {
        setRiotSmokeResult(bundle);
        setRiotSmokeStatus("empty");
        return;
      }

      setRiotSmokeResult(bundle);
      setImportedMatchBundles(loadImportedMatchBundles());
      setRiotSmokeStatus("success");
    } catch (error) {
      setRiotSmokeError(
        error instanceof Error
          ? error.message
          : "Riot API smoke test failed for an unknown reason.",
      );
      setRiotSmokeStatus("error");
    }
  }

  async function handleRiotBatchImportClick() {
    setRiotBatchImportStatus("loading");
    setRiotBatchImportResult(null);
    setRiotBatchImportError("");

    try {
      const result = await importRecentMatchSignalBundlesForRiotId({
        gameName: riotGameName,
        tagLine: riotTagLine,
        platformRoute: riotPlatformRoute,
        count: 10,
      });

      setRiotBatchImportResult(result);
      setImportedMatchBundles(loadImportedMatchBundles());
      setRiotBatchImportStatus("success");
    } catch (error) {
      setRiotBatchImportError(
        error instanceof Error
          ? error.message
          : "Riot batch import failed for an unknown reason.",
      );
      setRiotBatchImportStatus("error");
    }
  }

  const hasStoredRecords = records.length > 0;
  const hasEnoughRecordsForWeakTrends = records.length >= 2;
  const trendCards = hasEnoughRecordsForWeakTrends
    ? buildTrendCards(records)
    : [];
  const riotSmokeMatch = riotSmokeResult?.match;
  const recentImportedMatchBundles = importedMatchBundles.slice(0, 5);
  const importedMatches = importedMatchBundles
    .map((bundle) => bundle.match)
    .filter((match): match is NonNullable<typeof match> => match !== undefined);
  const mostRecentImportedMatch = importedMatches[0];
  const previousImportedMatches = importedMatches.slice(1);
  const recentPersonalBenchmark = buildRecentPersonalBenchmark(
    previousImportedMatches,
  );
  const roleSpecificBenchmark = mostRecentImportedMatch
    ? buildRoleSpecificBenchmark(
        previousImportedMatches,
        mostRecentImportedMatch.player.role,
      )
    : null;
  const championSpecificBenchmark = mostRecentImportedMatch
    ? buildChampionSpecificBenchmark(
        previousImportedMatches,
        mostRecentImportedMatch.player.championName,
      )
    : null;

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <p style={styles.eyebrow}>Track B</p>
        <h1 style={styles.title}>Trends</h1>
        <p style={styles.intro}>
          Manual reflection trends summarize what you reported after games.
        </p>
      </header>

      <p style={styles.lowConfidenceNote}>
        These trends come only from manual reflections. They are not objective
        performance analysis yet.
      </p>

      <section aria-labelledby="manual-trends-title">
        <header style={styles.sectionHeader}>
          <h2 id="manual-trends-title" style={styles.sectionTitle}>
            Manual reflection trends
          </h2>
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

      <aside style={styles.futureCard} aria-label="Future objective signals">
        <h2 style={styles.futureTitle}>Future objective signals</h2>
        <ul style={styles.futureList}>
          {futureObjectiveSignals.map((signal) => (
            <li key={signal}>{signal}</li>
          ))}
        </ul>
      </aside>

      <section style={styles.devPreview} aria-labelledby="developer-preview-title">
        <header style={styles.sectionHeader}>
          <h2 id="developer-preview-title" style={styles.sectionTitle}>
            Developer signal preview
          </h2>
          <p style={styles.cardDescription}>
            Mock/dev-only output from fixture data. This is not real user
            analysis and is separate from manual reflection trends.
          </p>
        </header>

        {mockCoachingSignals.length === 0 ? (
          <p style={styles.cardDescription}>
            No mock coaching signals were generated from the current fixture.
          </p>
        ) : (
          <ul style={styles.signalList}>
            {mockCoachingSignals.map((signal) => (
              <li key={`${signal.category}-${signal.title}`} style={styles.signalCard}>
                <h3 style={styles.cardTitle}>{signal.title}</h3>
                <p style={styles.cardDescription}>{signal.summary}</p>
                <div style={styles.signalMeta}>
                  <span>Category: {signal.category}</span>
                  <span>Severity: {signal.severity}</span>
                  <span>Confidence: {signal.confidence}</span>
                  <span>Evidence: {signal.evidence.length}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section style={styles.devPreview} aria-labelledby="riot-smoke-title">
        <header style={styles.sectionHeader}>
          <h2 id="riot-smoke-title" style={styles.sectionTitle}>
            Mock Riot import smoke test
          </h2>
          <p style={styles.cardDescription}>
            Mock/dev-only mapper output from raw Riot-shaped DTO fixtures. This
            is not real user data and is separate from manual reflection trends.
          </p>
        </header>

        <div style={styles.cardGrid}>
          <article style={styles.signalCard}>
            <h3 style={styles.cardTitle}>Mapped champion</h3>
            <p style={styles.cardValue}>
              {mockRiotImportedMatch.player.championName}
            </p>
          </article>
          <article style={styles.signalCard}>
            <h3 style={styles.cardTitle}>Mapped role</h3>
            <p style={styles.cardValue}>{mockRiotImportedMatch.player.role}</p>
          </article>
          <article style={styles.signalCard}>
            <h3 style={styles.cardTitle}>Mapped result</h3>
            <p style={styles.cardValue}>{mockRiotImportedMatch.player.result}</p>
          </article>
          <article style={styles.signalCard}>
            <h3 style={styles.cardTitle}>Mapped participants</h3>
            <p style={styles.cardValue}>
              {mockRiotImportedMatch.participants.length}
            </p>
          </article>
          <article style={styles.signalCard}>
            <h3 style={styles.cardTitle}>Generated signals</h3>
            <p style={styles.cardValue}>{mockRiotImportSignals.length}</p>
          </article>
        </div>
      </section>

      <section style={styles.devPreview} aria-labelledby="riot-api-smoke-title">
        <header style={styles.sectionHeader}>
          <h2 id="riot-api-smoke-title" style={styles.sectionTitle}>
            Dev-only Riot API smoke test
          </h2>
          <p style={styles.cardDescription}>
            Uses VITE_RIOT_API_KEY from .env.local. Do not ship this frontend
            key path.
          </p>
        </header>

        <form style={styles.smokeForm} onSubmit={handleRiotSmokeSubmit}>
          <div style={styles.formGrid}>
            <label style={styles.label}>
              <span style={styles.labelText}>gameName</span>
              <input
                style={styles.input}
                value={riotGameName}
                onChange={(event) => setRiotGameName(event.target.value)}
                autoComplete="off"
              />
            </label>

            <label style={styles.label}>
              <span style={styles.labelText}>tagLine</span>
              <input
                style={styles.input}
                value={riotTagLine}
                onChange={(event) => setRiotTagLine(event.target.value)}
                autoComplete="off"
              />
            </label>

            <label style={styles.label}>
              <span style={styles.labelText}>platformRoute</span>
              <select
                style={styles.input}
                value={riotPlatformRoute}
                onChange={(event) =>
                  setRiotPlatformRoute(event.target.value as RiotPlatformRoute)
                }
              >
                {riotPlatformOptions.map((platformRoute) => (
                  <option key={platformRoute} value={platformRoute}>
                    {platformRoute}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <button
            type="submit"
            style={{
              ...styles.button,
              ...(riotSmokeStatus === "loading" ? styles.buttonDisabled : {}),
            }}
            disabled={riotSmokeStatus === "loading"}
          >
            {riotSmokeStatus === "loading"
              ? "Fetching..."
              : "Fetch latest match bundle"}
          </button>

          <button
            type="button"
            style={{
              ...styles.button,
              ...(riotBatchImportStatus === "loading"
                ? styles.buttonDisabled
                : {}),
            }}
            disabled={riotBatchImportStatus === "loading"}
            onClick={handleRiotBatchImportClick}
          >
            {riotBatchImportStatus === "loading"
              ? "Importing..."
              : "Import last 10 matches"}
          </button>
        </form>

        {riotBatchImportStatus === "success" && riotBatchImportResult ? (
          <section
            style={styles.futureCard}
            aria-labelledby="riot-batch-import-title"
          >
            <header style={styles.sectionHeader}>
              <h3 id="riot-batch-import-title" style={styles.futureTitle}>
                Recent match import summary (dev-only)
              </h3>
              <p style={styles.cardDescription}>
                Sequential local prototype import. This is not final product
                UX or background sync.
              </p>
            </header>
            <div style={styles.signalMeta}>
              <span>Requested: {riotBatchImportResult.requestedCount}</span>
              <span>Imported: {riotBatchImportResult.importedCount}</span>
              <span>Skipped: {riotBatchImportResult.skippedCount}</span>
              <span>Failed: {riotBatchImportResult.failedCount}</span>
            </div>
            {riotBatchImportResult.errors.length > 0 ? (
              <ul style={styles.futureList}>
                {riotBatchImportResult.errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ) : null}
        {riotBatchImportStatus === "error" ? (
          <p style={styles.smokeError}>{riotBatchImportError}</p>
        ) : null}

        {riotSmokeStatus === "success" && riotSmokeResult && riotSmokeMatch ? (
          <>
            <div style={styles.cardGrid} aria-label="Riot API smoke result">
              <article style={styles.signalCard}>
                <h3 style={styles.cardTitle}>Riot ID resolved</h3>
                <p style={styles.cardValue}>{riotSmokeResult.accountRiotId}</p>
              </article>
              <article style={styles.signalCard}>
                <h3 style={styles.cardTitle}>Latest match ID</h3>
                <p style={styles.smokeResult}>{riotSmokeResult.matchId}</p>
              </article>
              <article style={styles.signalCard}>
                <h3 style={styles.cardTitle}>Champion</h3>
                <p style={styles.cardValue}>
                  {riotSmokeMatch.player.championName}
                </p>
              </article>
              <article style={styles.signalCard}>
                <h3 style={styles.cardTitle}>Role</h3>
                <p style={styles.cardValue}>{riotSmokeMatch.player.role}</p>
              </article>
              <article style={styles.signalCard}>
                <h3 style={styles.cardTitle}>Result</h3>
                <p style={styles.cardValue}>{riotSmokeMatch.player.result}</p>
              </article>
              <article style={styles.signalCard}>
                <h3 style={styles.cardTitle}>Participants</h3>
                <p style={styles.cardValue}>
                  {riotSmokeMatch.participants.length}
                </p>
              </article>
              <article style={styles.signalCard}>
                <h3 style={styles.cardTitle}>Timeline fetched</h3>
                <p style={styles.cardValue}>
                  {riotSmokeResult.timelineFetched ? "Yes" : "No"}
                </p>
              </article>
              <article style={styles.signalCard}>
                <h3 style={styles.cardTitle}>Generated signals</h3>
                <p style={styles.cardValue}>{riotSmokeResult.signals.length}</p>
              </article>
            </div>

            <section
              style={styles.futureCard}
              aria-labelledby="riot-signal-details-title"
            >
              <header style={styles.sectionHeader}>
                <h3 id="riot-signal-details-title" style={styles.futureTitle}>
                  Generated signal details (dev-only)
                </h3>
                <p style={styles.cardDescription}>
                  Rule-based smoke output for development only. This is not
                  final coaching.
                </p>
              </header>

              {riotSmokeResult.signals.length === 0 ? (
                <p style={styles.cardDescription}>
                  No coaching signals generated from this match with the current
                  rules.
                </p>
              ) : (
                <ul style={styles.signalList}>
                  {riotSmokeResult.signals.map((signal) => (
                    <li
                      key={`${signal.category}-${signal.title}`}
                      style={styles.signalCard}
                    >
                      <h4 style={styles.cardTitle}>{signal.title}</h4>
                      <div style={styles.signalMeta}>
                        <span>Category: {signal.category}</span>
                        <span>Severity: {signal.severity}</span>
                        <span>Confidence: {signal.confidence}</span>
                      </div>
                      <p style={styles.cardDescription}>{signal.summary}</p>

                      <div>
                        <p style={styles.status}>Evidence</p>
                        <ul style={styles.futureList}>
                          {signal.evidence.map((evidence) => (
                            <li key={`${signal.title}-${evidence.label}`}>
                              <strong>{evidence.label}:</strong>{" "}
                              {evidence.detail}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {signal.dataLimitations &&
                      signal.dataLimitations.length > 0 ? (
                        <div>
                          <p style={styles.status}>Data limitations</p>
                          <ul style={styles.futureList}>
                            {signal.dataLimitations.map((limitation) => (
                              <li key={`${signal.title}-${limitation}`}>
                                {limitation}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        ) : null}
        {riotSmokeStatus === "empty" ? (
          <p style={styles.smokeResult}>No recent match found</p>
        ) : null}
        {riotSmokeStatus === "error" ? (
          <p style={styles.smokeError}>{riotSmokeError}</p>
        ) : null}
      </section>

      <section
        style={styles.devPreview}
        aria-labelledby="benchmark-status-title"
      >
        <header style={styles.sectionHeader}>
          <h2 id="benchmark-status-title" style={styles.sectionTitle}>
            Local benchmark status
          </h2>
          <p style={styles.cardDescription}>
            Benchmarks are based only on local imported match history, not
            rank/global data.
          </p>
        </header>

        <div style={styles.cardGrid}>
          <article style={styles.signalCard}>
            <h3 style={styles.cardTitle}>Total imported matches</h3>
            <p style={styles.cardValue}>{importedMatches.length}</p>
            <p style={styles.cardDescription}>
              Local prototype records available for future signal comparisons.
            </p>
          </article>

          <article style={styles.signalCard}>
            <h3 style={styles.cardTitle}>Last 10 personal benchmark</h3>
            <p style={styles.cardValue}>
              {recentPersonalBenchmark ? "Available" : "Unavailable"}
            </p>
            <p style={styles.cardDescription}>
              {recentPersonalBenchmark
                ? `Sample size: ${recentPersonalBenchmark.sampleSize}`
                : "Needs at least 3 previous imported matches"}
            </p>
          </article>

          <article style={styles.signalCard}>
            <h3 style={styles.cardTitle}>Role-specific benchmark</h3>
            <p style={styles.cardValue}>
              {roleSpecificBenchmark ? "Available" : "Unavailable"}
            </p>
            <p style={styles.cardDescription}>
              {mostRecentImportedMatch
                ? `Reference role: ${mostRecentImportedMatch.player.role}`
                : "Import at least one match to choose a reference role."}
            </p>
            <p style={styles.cardDescription}>
              {roleSpecificBenchmark
                ? `Sample size: ${roleSpecificBenchmark.sampleSize}`
                : "Needs at least 3 previous imported matches"}
            </p>
          </article>

          <article style={styles.signalCard}>
            <h3 style={styles.cardTitle}>Champion-specific benchmark</h3>
            <p style={styles.cardValue}>
              {championSpecificBenchmark ? "Available" : "Unavailable"}
            </p>
            <p style={styles.cardDescription}>
              {mostRecentImportedMatch
                ? `Reference champion: ${mostRecentImportedMatch.player.championName}`
                : "Import at least one match to choose a reference champion."}
            </p>
            <p style={styles.cardDescription}>
              {championSpecificBenchmark
                ? `Sample size: ${championSpecificBenchmark.sampleSize}`
                : "Needs at least 3 previous imported matches"}
            </p>
          </article>
        </div>
      </section>

      <section style={styles.devPreview} aria-labelledby="import-history-title">
        <header style={styles.sectionHeader}>
          <h2 id="import-history-title" style={styles.sectionTitle}>
            Imported match history
          </h2>
          <p style={styles.cardDescription}>
            Local prototype storage for imported Riot match signal bundles. This
            is not final coaching history yet.
          </p>
        </header>

        {recentImportedMatchBundles.length === 0 ? (
          <p style={styles.cardDescription}>
            No imported match bundles stored locally yet.
          </p>
        ) : (
          <div style={styles.cardGrid}>
            {recentImportedMatchBundles.map((bundle) => (
              <article key={bundle.matchId ?? bundle.accountRiotId} style={styles.signalCard}>
                <h3 style={styles.cardTitle}>Match ID</h3>
                <p style={styles.smokeResult}>{bundle.matchId}</p>
                <div style={styles.signalMeta}>
                  <span>
                    Champion: {bundle.match?.player.championName ?? "Unknown"}
                  </span>
                  <span>Role: {bundle.match?.player.role ?? "Unknown"}</span>
                  <span>
                    Result: {bundle.match?.player.result ?? "Unknown"}
                  </span>
                  <span>Signals: {bundle.signals.length}</span>
                </div>
                <span style={styles.status}>Stored locally</span>
              </article>
            ))}
          </div>
        )}
      </section>

      <p style={styles.note}>
        No chart data, coaching advice, Riot match import, replay review, or
        benchmark comparison is being generated here yet.
      </p>
    </main>
  );
}
