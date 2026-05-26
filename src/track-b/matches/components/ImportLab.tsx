import { useEffect, useState } from "react";
import type { CSSProperties, FormEvent } from "react";

import type { RiotPlatformRoute } from "../../../core/providers/riot/riot.config";
import { buildDeterministicCoachingReview } from "../../coaching/coaching.review";
import { getMockCoachingSignals } from "../../coaching/mockMatchAnalysis";
import {
  buildChampionSpecificBenchmark,
  buildRecentPersonalBenchmark,
  buildRoleSpecificBenchmark,
} from "../match-benchmarks";
import {
  importLatestMatchSignalBundleForRiotId,
  importRecentMatchSignalBundlesForRiotId,
} from "../match-import.service";
import type {
  ImportedMatchSignalBundle,
  ImportRecentMatchSignalBundlesResult,
} from "../match-import.service";
import { loadImportedMatchBundles } from "../match-import.storage";
import {
  getMockRiotImportedMatchSummary,
  getMockRiotImportSignals,
} from "../mockRiotImportSmoke";

type RiotSmokeStatus = "idle" | "loading" | "success" | "empty" | "error";
type RiotBatchImportStatus = "idle" | "loading" | "success" | "error";
type EconomyCheckpointMinute = 10 | 15;
type EconomyCheckpointFrame = NonNullable<
  NonNullable<ImportedMatchSignalBundle["timeline"]>["playerTimeline"]["frameAt10"]
>;

const riotPlatformOptions: RiotPlatformRoute[] = ["na1", "euw1", "eun1", "kr"];

const mockCoachingSignals = getMockCoachingSignals();
const mockRiotImportedMatch = getMockRiotImportedMatchSummary();
const mockRiotImportSignals = getMockRiotImportSignals();

function getEconomyCheckpointFarmCount(
  frame?: EconomyCheckpointFrame,
): number | null {
  if (
    !frame ||
    (frame.minionsKilled === undefined &&
      frame.jungleMinionsKilled === undefined)
  ) {
    return null;
  }

  return (frame.minionsKilled ?? 0) + (frame.jungleMinionsKilled ?? 0);
}

function getEconomyCheckpointThreshold(
  role: string,
  minute: EconomyCheckpointMinute,
): number {
  if (role === "jungle") {
    return minute === 10 ? 35 : 60;
  }

  if (role === "support") {
    return minute === 10 ? 10 : 15;
  }

  return minute === 10 ? 55 : 85;
}

function getEconomyCheckpointStatus(
  farmCount: number | null,
  threshold: number,
): "below threshold" | "meets threshold" | "unavailable" {
  if (farmCount === null) {
    return "unavailable";
  }

  return farmCount < threshold ? "below threshold" : "meets threshold";
}

const styles = {
  lab: {
    display: "grid",
    gap: "18px",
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
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "14px",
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

export function ImportLab() {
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
  const riotTimeline = riotSmokeResult?.timeline;
  const riotTimelineFrames = [
    { label: "Frame at 10", frame: riotTimeline?.playerTimeline.frameAt10 },
    { label: "Frame at 15", frame: riotTimeline?.playerTimeline.frameAt15 },
    { label: "Frame at 20", frame: riotTimeline?.playerTimeline.frameAt20 },
  ];
  const deterministicReview = riotSmokeResult
    ? buildDeterministicCoachingReview({
        matchId: riotSmokeResult.matchId ?? undefined,
        signals: riotSmokeResult.signals,
      })
    : null;
  const economyCheckpointRows =
    riotSmokeMatch && riotTimeline
      ? ([
          { minute: 10, frame: riotTimeline.playerTimeline.frameAt10 },
          { minute: 15, frame: riotTimeline.playerTimeline.frameAt15 },
        ] as const).map(({ minute, frame }) => {
          const farmCount = getEconomyCheckpointFarmCount(frame);
          const threshold = getEconomyCheckpointThreshold(
            riotSmokeMatch.player.role,
            minute,
          );

          return {
            minute,
            farmCount,
            threshold,
            status: getEconomyCheckpointStatus(farmCount, threshold),
          };
        })
      : [];

  return (
    <div style={styles.lab}>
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
              aria-labelledby="deterministic-review-preview-title"
            >
              <header style={styles.sectionHeader}>
                <h3
                  id="deterministic-review-preview-title"
                  style={styles.futureTitle}
                >
                  Deterministic coaching review preview
                </h3>
                <p style={styles.cardDescription}>
                  This is deterministic and evidence-based. No AI generation
                  yet. This is not final coaching. This is a single-match
                  review unless history evidence is shown.
                </p>
              </header>

              {!deterministicReview ? (
                <p style={styles.cardDescription}>
                  No deterministic review generated because no signals were
                  detected.
                </p>
              ) : (
                <div style={styles.signalCard}>
                  <p style={styles.status}>Primary signal</p>
                  <h4 style={styles.cardTitle}>
                    {deterministicReview.detectedPattern.title}
                  </h4>
                  <p style={styles.cardDescription}>
                    {deterministicReview.detectedPattern.summary}
                  </p>
                  <div style={styles.signalMeta}>
                    <span>
                      Severity: {deterministicReview.detectedPattern.severity}
                    </span>
                    <span>
                      Confidence:{" "}
                      {deterministicReview.detectedPattern.confidence}
                    </span>
                    <span>
                      Duration: {deterministicReview.nextGameFocus.duration}
                    </span>
                  </div>

                  <div>
                    <p style={styles.status}>Next-game focus</p>
                    <h5 style={styles.cardTitle}>
                      {deterministicReview.nextGameFocus.title}
                    </h5>
                    <p style={styles.cardDescription}>
                      {deterministicReview.nextGameFocus.instruction}
                    </p>
                  </div>

                  {deterministicReview.supportingSignals.length > 0 ? (
                    <div>
                      <p style={styles.status}>Supporting signals</p>
                      <ul style={styles.futureList}>
                        {deterministicReview.supportingSignals.map(
                          (signal) => (
                            <li key={`${signal.category}-${signal.title}`}>
                              {signal.title}
                            </li>
                          ),
                        )}
                      </ul>
                    </div>
                  ) : null}

                  <div>
                    <p style={styles.status}>What not to overclaim</p>
                    <ul style={styles.futureList}>
                      {deterministicReview.whatNotToOverclaim.map((limit) => (
                        <li key={limit}>{limit}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </section>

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

            {riotTimeline ? (
              <>
                <section
                  style={styles.futureCard}
                  aria-labelledby="riot-frame-debug-title"
                >
                  <header style={styles.sectionHeader}>
                    <h3 id="riot-frame-debug-title" style={styles.futureTitle}>
                      Timeline frame snapshots (dev-only debug)
                    </h3>
                    <p style={styles.cardDescription}>
                      Raw mapped frame checkpoints for debugging timeline import.
                      This is not coaching advice.
                    </p>
                  </header>

                  <div style={styles.signalMeta}>
                    {riotTimelineFrames.map(({ label, frame }) => (
                      <span key={label}>
                        {label}: {frame ? "Available" : "Missing"}
                      </span>
                    ))}
                  </div>

                  <div style={styles.cardGrid}>
                    {riotTimelineFrames
                      .filter(({ frame }) => frame !== undefined)
                      .map(({ label, frame }) => (
                        <article key={label} style={styles.signalCard}>
                          <h4 style={styles.cardTitle}>{label}</h4>
                          <div style={styles.signalMeta}>
                            <span>Timestamp: {frame?.timestampSeconds}s</span>
                            {frame?.level !== undefined ? (
                              <span>Level: {frame.level}</span>
                            ) : null}
                            {frame?.totalGold !== undefined ? (
                              <span>Total gold: {frame.totalGold}</span>
                            ) : null}
                            {frame?.xp !== undefined ? (
                              <span>XP: {frame.xp}</span>
                            ) : null}
                            {frame?.minionsKilled !== undefined ? (
                              <span>Minions: {frame.minionsKilled}</span>
                            ) : null}
                            {frame?.jungleMinionsKilled !== undefined ? (
                              <span>
                                Jungle minions: {frame.jungleMinionsKilled}
                              </span>
                            ) : null}
                          </div>
                        </article>
                      ))}
                  </div>
                </section>

                <section
                  style={styles.futureCard}
                  aria-labelledby="riot-economy-debug-title"
                >
                  <header style={styles.sectionHeader}>
                    <h3
                      id="riot-economy-debug-title"
                      style={styles.futureTitle}
                    >
                      Dev-only economy checkpoint debug
                    </h3>
                    <p style={styles.cardDescription}>
                      This explains whether the Early economy checkpoint signal
                      should fire. It is not coaching advice.
                    </p>
                  </header>

                  <div style={styles.signalMeta}>
                    <span>Player role: {riotSmokeMatch.player.role}</span>
                  </div>

                  <div style={styles.cardGrid}>
                    {economyCheckpointRows.map((checkpoint) => (
                      <article
                        key={`${checkpoint.minute}m-economy-debug`}
                        style={styles.signalCard}
                      >
                        <h4 style={styles.cardTitle}>
                          {checkpoint.minute}m checkpoint
                        </h4>
                        <div style={styles.signalMeta}>
                          <span>
                            Total farm:{" "}
                            {checkpoint.farmCount ?? "unavailable"}
                          </span>
                          <span>
                            Fallback threshold: {checkpoint.threshold}
                          </span>
                          <span>Status: {checkpoint.status}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </>
            ) : null}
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
              <article
                key={bundle.matchId ?? bundle.accountRiotId}
                style={styles.signalCard}
              >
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
                  <span>Timeline: {bundle.timeline ? "Yes" : "No"}</span>
                  <span>
                    10m:{" "}
                    {bundle.timeline?.playerTimeline.frameAt10 ? "yes" : "no"}
                  </span>
                  <span>
                    15m:{" "}
                    {bundle.timeline?.playerTimeline.frameAt15 ? "yes" : "no"}
                  </span>
                  <span>
                    20m:{" "}
                    {bundle.timeline?.playerTimeline.frameAt20 ? "yes" : "no"}
                  </span>
                </div>
                <span style={styles.status}>
                  Stored locally - prototype timeline debug
                </span>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
