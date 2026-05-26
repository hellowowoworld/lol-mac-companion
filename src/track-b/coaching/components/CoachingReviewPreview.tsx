import type { CSSProperties } from "react";

import type { CoachingReview } from "../coaching.types";

type CoachingReviewPreviewProps = {
  review: CoachingReview | null;
  variant?: "dev" | "product";
};

const styles = {
  card: {
    display: "grid",
    gap: "10px",
    padding: "16px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.02)",
  },
  header: {
    display: "grid",
    gap: "8px",
  },
  title: {
    margin: 0,
    color: "#dde5f0",
    fontSize: "1rem",
    lineHeight: 1.3,
  },
  nestedCard: {
    display: "grid",
    gap: "10px",
    padding: "14px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "8px",
    background: "rgba(12, 18, 28, 0.32)",
  },
  signalTitle: {
    margin: 0,
    color: "#f5f7fb",
    fontSize: "1.05rem",
    lineHeight: 1.25,
  },
  description: {
    margin: 0,
    color: "var(--text-muted)",
    lineHeight: 1.5,
  },
  meta: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    color: "var(--text-muted)",
    fontSize: "0.86rem",
    lineHeight: 1.4,
  },
  label: {
    width: "fit-content",
    border: "1px solid rgba(248, 212, 136, 0.28)",
    borderRadius: "999px",
    color: "#ffe0a1",
    fontSize: "0.8rem",
    fontWeight: 800,
    padding: "6px 10px",
    background: "rgba(217, 164, 65, 0.1)",
  },
  list: {
    display: "grid",
    gap: "8px",
    margin: 0,
    paddingLeft: "20px",
    color: "var(--text-muted)",
    lineHeight: 1.5,
  },
} satisfies Record<string, CSSProperties>;

export function CoachingReviewPreview({
  review,
  variant = "product",
}: CoachingReviewPreviewProps) {
  const isDev = variant === "dev";

  return (
    <section
      style={styles.card}
      aria-labelledby="coaching-review-preview-title"
    >
      <header style={styles.header}>
        <h3 id="coaching-review-preview-title" style={styles.title}>
          {isDev
            ? "Deterministic coaching review preview"
            : "Latest coaching review"}
        </h3>
        <p style={styles.description}>
          {isDev
            ? "This is deterministic and evidence-based. No AI generation yet. This is not final coaching. This is a single-match review unless history evidence is shown."
            : "Evidence-based review generated from imported match signals."}
        </p>
      </header>

      {!review ? (
        <p style={styles.description}>
          No deterministic review generated because no signals were detected.
        </p>
      ) : (
        <div style={styles.nestedCard}>
          <p style={styles.label}>Primary signal</p>
          <h4 style={styles.signalTitle}>{review.detectedPattern.title}</h4>
          <p style={styles.description}>{review.detectedPattern.summary}</p>
          <div style={styles.meta}>
            <span>Severity: {review.detectedPattern.severity}</span>
            <span>Confidence: {review.detectedPattern.confidence}</span>
            <span>Duration: {review.nextGameFocus.duration}</span>
          </div>

          <div>
            <p style={styles.label}>Next-game focus</p>
            <h5 style={styles.signalTitle}>{review.nextGameFocus.title}</h5>
            <p style={styles.description}>
              {review.nextGameFocus.instruction}
            </p>
            {review.nextGameFocus.successCheck ? (
              <p style={styles.description}>
                Success check: {review.nextGameFocus.successCheck}
              </p>
            ) : null}
          </div>

          {review.supportingSignals.length > 0 ? (
            <div>
              <p style={styles.label}>Supporting signals</p>
              <ul style={styles.list}>
                {review.supportingSignals.slice(0, 2).map((signal) => (
                  <li key={`${signal.category}-${signal.title}`}>
                    {signal.title}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div>
            <p style={styles.label}>What not to overclaim</p>
            <ul style={styles.list}>
              {review.whatNotToOverclaim.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
