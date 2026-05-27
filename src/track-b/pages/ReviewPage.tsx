import { useEffect, useState } from "react";
import type { CSSProperties } from "react";

import { PlaceholderReviewCard } from "../review/components/PlaceholderReviewCard";
import { ReflectionForm } from "../review/components/ReflectionForm";
import { ReviewSummaryCard } from "../review/components/ReviewSummaryCard";
import { buildPlaceholderReview } from "../review/review.domain";
import {
  loadReviewRecords,
  prependReviewRecord,
  type PostGameReviewRecord,
} from "../review/review.storage";
import type { PostGameReflection } from "../review/review.types";

const futurePipelineItems = [
  "Match history analysis: coming later",
  "Pattern detection across games: coming later",
  "Personalized coaching generation: coming later",
];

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
  layout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: "18px",
  },
  emptyState: {
    display: "grid",
    gap: "12px",
    padding: "18px",
    border: "1px solid var(--panel-border)",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.035)",
  },
  emptyLead: {
    margin: 0,
    color: "#f5f7fb",
    fontSize: "1.05rem",
    fontWeight: 800,
    lineHeight: 1.35,
  },
  statusList: {
    display: "grid",
    gap: "8px",
    margin: 0,
    paddingLeft: "20px",
    color: "var(--text-muted)",
    lineHeight: 1.5,
  },
  results: {
    display: "grid",
    gap: "14px",
  },
  resultHeader: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
  },
  resultTitle: {
    margin: 0,
    color: "#f5f7fb",
    fontSize: "1.35rem",
    lineHeight: 1.2,
  },
  resetButton: {
    minHeight: "42px",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.045)",
    color: "#dde5f0",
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
    opacity: 0.76,
  },
  futureTitle: {
    margin: 0,
    color: "#dde5f0",
    fontSize: "1rem",
    lineHeight: 1.3,
  },
  historyCard: {
    display: "grid",
    gap: "12px",
    padding: "16px",
    border: "1px solid var(--panel-border)",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.03)",
  },
  historyHeader: {
    display: "grid",
    gap: "4px",
  },
  historyTitle: {
    margin: 0,
    color: "#f5f7fb",
    fontSize: "1.08rem",
    lineHeight: 1.25,
  },
  historyText: {
    margin: 0,
    color: "var(--text-muted)",
    lineHeight: 1.5,
  },
  historyList: {
    display: "grid",
    gap: "8px",
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  historyButton: {
    display: "grid",
    gap: "4px",
    width: "100%",
    padding: "12px",
    border: "1px solid rgba(255, 255, 255, 0.09)",
    borderRadius: "8px",
    background: "rgba(10, 14, 22, 0.38)",
    color: "#f5f7fb",
    cursor: "pointer",
    textAlign: "left",
  },
  historyButtonActive: {
    border: "1px solid rgba(248, 212, 136, 0.42)",
    background: "rgba(217, 164, 65, 0.12)",
  },
  historyMeta: {
    color: "var(--text-muted)",
    fontSize: "0.86rem",
  },
} satisfies Record<string, CSSProperties>;

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatRole(role: string): string {
  if (role === "adc") {
    return "ADC";
  }

  return role.charAt(0).toUpperCase() + role.slice(1);
}

function formatResult(result: string): string {
  return result === "win" ? "Win" : "Loss";
}

export function ReviewPage() {
  const [records, setRecords] = useState<PostGameReviewRecord[]>([]);
  const [currentRecord, setCurrentRecord] =
    useState<PostGameReviewRecord | null>(null);

  useEffect(() => {
    const storedRecords = loadReviewRecords();
    setRecords(storedRecords);
    setCurrentRecord(storedRecords[0] ?? null);
  }, []);

  function handleReflectionSubmit(submittedReflection: PostGameReflection) {
    const review = buildPlaceholderReview(submittedReflection);
    const nextRecord = {
      reflection: submittedReflection,
      review,
    };

    const nextRecords = prependReviewRecord(nextRecord);
    setRecords(nextRecords);
    setCurrentRecord(nextRecord);
  }

  function handleResetReview() {
    setCurrentRecord(null);
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <p style={styles.eyebrow}>Track B</p>
        <h1 style={styles.title}>Review</h1>
        <p style={styles.intro}>
          Manual reflection is a fallback/dev scaffold for adding context when
          match import is missing or incomplete. The long-term coaching path is
          imported match analysis with grounded review signals.
        </p>
      </header>

      <section style={styles.layout} aria-label="Post-game reflection">
        {!currentRecord ? (
          <article style={styles.emptyState} aria-label="Current review status">
            <p style={styles.emptyLead}>
              Manual reflections are available when match import is missing or
              when you want to add context.
            </p>
            <ul style={styles.statusList}>
              <li>Imported match review is handled from Trends.</li>
              <li>Manual entries are useful bootstrap/fallback context.</li>
              <li>No automatic coaching provider yet.</li>
            </ul>
          </article>
        ) : (
          <section style={styles.results} aria-label="Generated review">
            <div style={styles.resultHeader}>
              <h2 style={styles.resultTitle}>Current review</h2>
              <button
                type="button"
                style={styles.resetButton}
                onClick={handleResetReview}
              >
                Reset current view
              </button>
            </div>
            <ReviewSummaryCard reflection={currentRecord.reflection} />
            <PlaceholderReviewCard review={currentRecord.review} />
          </section>
        )}

        <ReflectionForm onSubmit={handleReflectionSubmit} />

        <section style={styles.historyCard} aria-label="Recent review history">
          <header style={styles.historyHeader}>
            <h2 style={styles.historyTitle}>Recent review history</h2>
            <p style={styles.historyText}>
              Stored locally in this browser shell for now. This is the first
              memory layer before real match import and trend analysis.
            </p>
          </header>

          {records.length === 0 ? (
            <p style={styles.historyText}>
              No stored reviews yet. Submit a reflection to start building
              history.
            </p>
          ) : (
            <ul style={styles.historyList}>
              {records.slice(0, 5).map((record) => {
                const isActive =
                  currentRecord?.reflection.id === record.reflection.id;

                return (
                  <li key={record.reflection.id}>
                    <button
                      type="button"
                      style={{
                        ...styles.historyButton,
                        ...(isActive ? styles.historyButtonActive : {}),
                      }}
                      onClick={() => setCurrentRecord(record)}
                    >
                      <strong>
                        {record.reflection.champion || "Unknown champion"} ·{" "}
                        {formatRole(record.reflection.role)} ·{" "}
                        {formatResult(record.reflection.result)}
                      </strong>
                      <span style={styles.historyMeta}>
                        {formatDate(record.reflection.createdAt)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <aside style={styles.futureCard} aria-label="Future review pipeline">
          <h2 style={styles.futureTitle}>Future review pipeline</h2>
          <ul style={styles.statusList}>
            {futurePipelineItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </aside>
      </section>
    </main>
  );
}
