import type { CSSProperties } from "react";

import type { PostGameReview } from "../review.types";

type PlaceholderReviewCardProps = {
  review: PostGameReview;
};

const styles = {
  card: {
    display: "grid",
    gap: "18px",
    width: "100%",
    padding: "20px",
    border: "1px solid rgba(248, 212, 136, 0.28)",
    borderRadius: "8px",
    background:
      "linear-gradient(180deg, rgba(217, 164, 65, 0.1), rgba(255, 255, 255, 0.035))",
  },
  header: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
  },
  headingGroup: {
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
    fontSize: "1.25rem",
    lineHeight: 1.2,
  },
  badge: {
    border: "1px solid rgba(248, 212, 136, 0.38)",
    borderRadius: "999px",
    color: "#ffe0a1",
    fontSize: "0.82rem",
    fontWeight: 800,
    padding: "6px 10px",
    background: "rgba(217, 164, 65, 0.14)",
  },
  manualNote: {
    margin: 0,
    color: "var(--text-muted)",
    lineHeight: 1.5,
  },
  blockList: {
    display: "grid",
    gap: "10px",
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  block: {
    display: "grid",
    gap: "5px",
    padding: "14px",
    border: "1px solid rgba(255, 255, 255, 0.09)",
    borderRadius: "8px",
    background: "rgba(10, 14, 22, 0.42)",
  },
  blockTitle: {
    margin: 0,
    color: "#f5f7fb",
    fontSize: "0.95rem",
  },
  blockBody: {
    margin: 0,
    color: "#cbd3df",
    lineHeight: 1.5,
  },
  callouts: {
    display: "grid",
    gap: "10px",
  },
  callout: {
    display: "grid",
    gap: "5px",
    padding: "14px",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.045)",
  },
  calloutLabel: {
    margin: 0,
    color: "#f8d488",
    fontSize: "0.8rem",
    fontWeight: 800,
    textTransform: "uppercase",
  },
  calloutText: {
    margin: 0,
    color: "#f5f7fb",
    lineHeight: 1.5,
  },
  disclaimer: {
    margin: 0,
    paddingTop: "12px",
    borderTop: "1px solid rgba(255, 255, 255, 0.08)",
    color: "var(--text-muted)",
    fontSize: "0.9rem",
    lineHeight: 1.5,
  },
} satisfies Record<string, CSSProperties>;

export function PlaceholderReviewCard(props: PlaceholderReviewCardProps) {
  const { review } = props;

  return (
    <article style={styles.card} aria-labelledby="placeholder-review-title">
      <header style={styles.header}>
        <div style={styles.headingGroup}>
          <p style={styles.eyebrow}>Provisional review</p>
          <h3 id="placeholder-review-title" style={styles.title}>
            Manual reflection summary
          </h3>
        </div>
        <span style={styles.badge}>Manual placeholder</span>
      </header>

      <p style={styles.manualNote}>
        This review is built only from the reflection you entered. It does not
        include Riot match history, replay analysis, or automated coaching.
      </p>

      <ul style={styles.blockList}>
        {review.summary.map((block) => (
          <li key={block.title} style={styles.block}>
            <h4 style={styles.blockTitle}>{block.title}</h4>
            <p style={styles.blockBody}>{block.body}</p>
          </li>
        ))}
      </ul>

      <div style={styles.callouts}>
        <section style={styles.callout} aria-label="Takeaway">
          <p style={styles.calloutLabel}>Takeaway</p>
          <p style={styles.calloutText}>{review.takeaway}</p>
        </section>

        <section style={styles.callout} aria-label="Next step">
          <p style={styles.calloutLabel}>Next step</p>
          <p style={styles.calloutText}>{review.nextStep}</p>
        </section>
      </div>

      <p style={styles.disclaimer}>{review.disclaimer}</p>
    </article>
  );
}
