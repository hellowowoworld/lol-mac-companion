import { useEffect, useState } from "react";
import type { CSSProperties, FormEvent } from "react";

import type { RiotPlatformRoute } from "../../core/providers/riot/riot.config";
import {
  loadRiotProfile,
  saveRiotProfile,
  type RiotProfile,
} from "../../core/providers/riot/riot-profile.storage";
import { CoachingInsightPreview } from "../coaching/components/CoachingInsightPreview";
import { buildCoachingInsightsFromSignals } from "../coaching/coaching-insights";
import { ImportLab } from "../matches/components/ImportLab";
import { loadImportedMatchBundles } from "../matches/match-import.storage";
import {
  importRecentMatchSignalBundlesForRiotId,
  type ImportedMatchSignalBundle,
  type ImportRecentMatchSignalBundlesResult,
} from "../matches/match-import.service";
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
type ProfileImportStatus = "idle" | "loading" | "success" | "error";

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
const riotPlatformOptions: RiotPlatformRoute[] = ["na1", "euw1", "eun1", "kr"];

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
  secondaryButton: {
    width: "fit-content",
    minHeight: "42px",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.045)",
    color: "#dde5f0",
    cursor: "pointer",
    fontWeight: 800,
    padding: "0 14px",
  },
  buttonDisabled: {
    cursor: "not-allowed",
    opacity: 0.62,
  },
  setupForm: {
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
  setupResult: {
    margin: 0,
    color: "#f5f7fb",
    lineHeight: 1.5,
  },
  setupError: {
    margin: 0,
    color: "#ffb4a8",
    lineHeight: 1.5,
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
  const [riotProfile, setRiotProfile] = useState<RiotProfile | null>(null);
  const [riotGameName, setRiotGameName] = useState("");
  const [riotTagLine, setRiotTagLine] = useState("");
  const [riotPlatformRoute, setRiotPlatformRoute] =
    useState<RiotPlatformRoute>("na1");
  const [isEditingRiotProfile, setIsEditingRiotProfile] = useState(false);
  const [riotProfileError, setRiotProfileError] = useState("");
  const [profileImportStatus, setProfileImportStatus] =
    useState<ProfileImportStatus>("idle");
  const [profileImportResult, setProfileImportResult] =
    useState<ImportRecentMatchSignalBundlesResult | null>(null);
  const [profileImportError, setProfileImportError] = useState("");
  const [isImportLabOpen, setIsImportLabOpen] = useState(false);

  useEffect(() => {
    setRecords(loadReviewRecords());
    setImportedMatchBundles(loadImportedMatchBundles());

    const savedProfile = loadRiotProfile();
    setRiotProfile(savedProfile);

    if (savedProfile) {
      setRiotGameName(savedProfile.gameName);
      setRiotTagLine(savedProfile.tagLine);
      setRiotPlatformRoute(savedProfile.platformRoute);
    }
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

  function handleRiotProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedGameName = riotGameName.trim();
    const trimmedTagLine = riotTagLine.trim();

    if (!trimmedGameName || !trimmedTagLine) {
      setRiotProfileError("Enter both Riot ID and tag before saving.");
      return;
    }

    const savedProfile = saveRiotProfile({
      gameName: trimmedGameName,
      tagLine: trimmedTagLine,
      platformRoute: riotPlatformRoute,
    });

    setRiotProfile(savedProfile);
    setRiotGameName(savedProfile.gameName);
    setRiotTagLine(savedProfile.tagLine);
    setRiotPlatformRoute(savedProfile.platformRoute);
    setRiotProfileError("");
    setProfileImportResult(null);
    setProfileImportError("");
    setProfileImportStatus("idle");
    setIsEditingRiotProfile(false);
  }

  function handleEditRiotProfileClick() {
    if (riotProfile) {
      setRiotGameName(riotProfile.gameName);
      setRiotTagLine(riotProfile.tagLine);
      setRiotPlatformRoute(riotProfile.platformRoute);
    }

    setRiotProfileError("");
    setIsEditingRiotProfile(true);
  }

  async function handleProfileImportClick() {
    if (!riotProfile) {
      setProfileImportError("Save a Riot profile before importing matches.");
      setProfileImportStatus("error");
      return;
    }

    setProfileImportStatus("loading");
    setProfileImportResult(null);
    setProfileImportError("");

    try {
      const result = await importRecentMatchSignalBundlesForRiotId({
        gameName: riotProfile.gameName,
        tagLine: riotProfile.tagLine,
        platformRoute: riotProfile.platformRoute,
        count: 10,
      });

      setProfileImportResult(result);
      setImportedMatchBundles(loadImportedMatchBundles());
      window.dispatchEvent(new Event(importedMatchesUpdatedEventName));
      setProfileImportStatus("success");
    } catch (error) {
      setProfileImportError(
        error instanceof Error
          ? error.message
          : "Recent match import failed for an unknown reason.",
      );
      setProfileImportStatus("error");
    }
  }

  const hasStoredRecords = records.length > 0;
  const hasEnoughRecordsForWeakTrends = records.length >= 2;
  const trendCards = hasEnoughRecordsForWeakTrends
    ? buildTrendCards(records)
    : [];
  const latestImportedBundle = importedMatchBundles[0];
  const latestCoachingInsights = latestImportedBundle
    ? buildCoachingInsightsFromSignals({
        latestBundle: latestImportedBundle,
        recentBundles: importedMatchBundles,
      })
    : [];
  const primaryCoachingInsight = latestCoachingInsights[0] ?? null;
  const isProfileImportLoading = profileImportStatus === "loading";
  const isShowingRiotProfileForm = !riotProfile || isEditingRiotProfile;

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <p style={styles.eyebrow}>Track B</p>
        <h1 style={styles.title}>Trends</h1>
        <p style={styles.intro}>
          Imported Riot match history powers local personal benchmarks and the
          evidence-based review preview. Manual reflections remain available as
          lower-confidence fallback context.
        </p>
      </header>

      <section aria-labelledby="latest-coaching-insight-title">
        <header style={styles.sectionHeader}>
          <h2 id="latest-coaching-insight-title" style={styles.sectionTitle}>
            Latest coaching insight
          </h2>
          <p style={styles.cardDescription}>
            User-facing interpretation from the most recent locally imported
            Riot match and recent local history.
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
            <CoachingInsightPreview insight={primaryCoachingInsight} />
          </div>
        ) : (
          <article style={styles.emptyState}>
            <h2 style={styles.emptyTitle}>No coaching insight yet</h2>
            <p style={styles.cardDescription}>
              Import a recent Riot match to generate an evidence-based coaching
              insight.
            </p>
          </article>
        )}
      </section>

      <article style={styles.setupCard} aria-label="Riot profile setup">
        <h2 style={styles.emptyTitle}>
          Import recent matches to personalize coaching
        </h2>
        <p style={styles.cardDescription}>
          Imported match history enables local personal benchmarks and
          evidence-based reviews. This saves only your Riot ID, tag, and
          platform route; it never stores an API key.
        </p>

        {isShowingRiotProfileForm ? (
          <form style={styles.setupForm} onSubmit={handleRiotProfileSubmit}>
            <div style={styles.formGrid}>
              <label style={styles.label}>
                <span style={styles.labelText}>Riot ID</span>
                <input
                  style={styles.input}
                  value={riotGameName}
                  onChange={(event) => setRiotGameName(event.target.value)}
                  placeholder="Game name"
                />
              </label>
              <label style={styles.label}>
                <span style={styles.labelText}>Tag</span>
                <input
                  style={styles.input}
                  value={riotTagLine}
                  onChange={(event) => setRiotTagLine(event.target.value)}
                  placeholder="NA1"
                />
              </label>
              <label style={styles.label}>
                <span style={styles.labelText}>Platform</span>
                <select
                  style={styles.input}
                  value={riotPlatformRoute}
                  onChange={(event) =>
                    setRiotPlatformRoute(
                      event.target.value as RiotPlatformRoute,
                    )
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
            {riotProfileError ? (
              <p style={styles.setupError}>{riotProfileError}</p>
            ) : null}
            <div style={styles.setupActions}>
              <button type="submit" style={styles.primaryButton}>
                Save Riot profile
              </button>
              {riotProfile ? (
                <button
                  type="button"
                  style={styles.secondaryButton}
                  onClick={() => setIsEditingRiotProfile(false)}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        ) : (
          <>
            <div style={styles.metricBar}>
              <span style={styles.metricPill}>
                Riot ID: {riotProfile.gameName}#{riotProfile.tagLine}
              </span>
              <span style={styles.metricPill}>
                Platform: {riotProfile.platformRoute}
              </span>
              <span style={styles.metricPill}>
                Imported matches: {importedMatchBundles.length}
              </span>
            </div>
            <div style={styles.setupActions}>
              <button
                type="button"
                style={{
                  ...styles.primaryButton,
                  ...(isProfileImportLoading ? styles.buttonDisabled : {}),
                }}
                disabled={isProfileImportLoading}
                onClick={handleProfileImportClick}
              >
                {isProfileImportLoading
                  ? "Importing..."
                  : "Import recent matches"}
              </button>
              <button
                type="button"
                style={styles.secondaryButton}
                onClick={handleEditRiotProfileClick}
              >
                Edit Riot profile
              </button>
            </div>
            {profileImportResult ? (
              <p style={styles.setupResult}>
                Imported {profileImportResult.importedCount}; skipped{" "}
                {profileImportResult.skippedCount}; failed{" "}
                {profileImportResult.failedCount}.
              </p>
            ) : null}
            {profileImportResult?.errors.length ? (
              <ul style={styles.futureList}>
                {profileImportResult.errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            ) : null}
            {profileImportError ? (
              <p style={styles.setupError}>{profileImportError}</p>
            ) : null}
          </>
        )}
      </article>

      <section aria-labelledby="manual-trends-title">
        <header style={styles.sectionHeader}>
          <h2 id="manual-trends-title" style={styles.sectionTitle}>
            Manual reflection trends
          </h2>
          <p style={styles.lowConfidenceNote}>
            Manual reflection trends are lower-confidence fallback context. They
            come only from what you typed after games, not imported match
            evidence.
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
        reflections as lower-confidence fallback context; replay review and
        generated coaching prose are still future work.
      </p>
    </main>
  );
}
