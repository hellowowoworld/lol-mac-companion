import type { CSSProperties } from "react";

import type {
  CoachingInsight,
  CoachingInsightEvidenceBullet,
  CoachingInsightScope,
  EvidenceBulletKind,
} from "../coaching-insight.types";

type CoachingInsightPreviewProps = {
  insight: CoachingInsight | null;
};

const scopeLabels: Record<CoachingInsightScope, string> = {
  single_match: "Single-match signal",
  recent_trend: "Recent trend",
  improvement_check: "Improvement check",
};

const evidenceLabels: Record<EvidenceBulletKind, string> = {
  measured_fact: "What happened",
  derived_relation: "Why it matters",
  history_context: "Recent context",
  manual_context: "Your context",
  limitation: "Caveat",
};

const styles = {
  card: {
    display: "grid",
    gap: "14px",
    padding: "18px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.035)",
  },
  header: {
    display: "grid",
    gap: "8px",
  },
  title: {
    margin: 0,
    color: "#f5f7fb",
    fontSize: "1.25rem",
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
  },
  pill: {
    width: "fit-content",
    border: "1px solid rgba(248, 212, 136, 0.28)",
    borderRadius: "999px",
    color: "#ffe0a1",
    fontSize: "0.8rem",
    fontWeight: 800,
    padding: "6px 10px",
    background: "rgba(217, 164, 65, 0.1)",
  },
  section: {
    display: "grid",
    gap: "10px",
  },
  sectionTitle: {
    margin: 0,
    color: "#dde5f0",
    fontSize: "1rem",
    lineHeight: 1.3,
  },
  evidenceList: {
    display: "grid",
    gap: "10px",
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  evidenceItem: {
    display: "grid",
    gap: "5px",
    padding: "12px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "8px",
    background: "rgba(10, 14, 22, 0.3)",
  },
  evidenceLabel: {
    margin: 0,
    color: "#ffe0a1",
    fontSize: "0.8rem",
    fontWeight: 800,
    lineHeight: 1.3,
  },
  nestedCard: {
    display: "grid",
    gap: "8px",
    padding: "14px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "8px",
    background: "rgba(12, 18, 28, 0.32)",
  },
  focusTitle: {
    margin: 0,
    color: "#f5f7fb",
    fontSize: "1.05rem",
    lineHeight: 1.25,
  },
} satisfies Record<string, CSSProperties>;

function getEvidenceKey(
  evidence: CoachingInsightEvidenceBullet,
  index: number,
): string {
  return `${evidence.kind}-${evidence.text}-${index}`;
}

function formatConfidence(confidence: CoachingInsight["confidence"]): string {
  return confidence.charAt(0).toUpperCase() + confidence.slice(1);
}

export function CoachingInsightPreview({
  insight,
}: CoachingInsightPreviewProps) {
  if (!insight) {
    return (
      <section style={styles.card} aria-label="Coaching insight">
        <p style={styles.description}>No coaching insight generated yet.</p>
      </section>
    );
  }

  return (
    <section style={styles.card} aria-labelledby="coaching-insight-title">
      <header style={styles.header}>
        <h3 id="coaching-insight-title" style={styles.title}>
          {insight.title}
        </h3>
        <div style={styles.meta}>
          <span style={styles.pill}>{scopeLabels[insight.scope]}</span>
          <span style={styles.pill}>
            Confidence: {formatConfidence(insight.confidence)}
          </span>
        </div>
        <p style={styles.description}>{insight.summary}</p>
      </header>

      <section style={styles.section} aria-label="Insight evidence">
        <h4 style={styles.sectionTitle}>Evidence</h4>
        <ul style={styles.evidenceList}>
          {insight.evidence.map((evidence, index) => (
            <li key={getEvidenceKey(evidence, index)} style={styles.evidenceItem}>
              <p style={styles.evidenceLabel}>
                {evidenceLabels[evidence.kind]}
              </p>
              <p style={styles.description}>{evidence.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {insight.chain?.hypothesis ? (
        <section style={styles.nestedCard} aria-label="Working hypothesis">
          <h4 style={styles.sectionTitle}>Working hypothesis</h4>
          <p style={styles.description}>{insight.chain.hypothesis.text}</p>
        </section>
      ) : null}

      {insight.suggestedFocus ? (
        <section style={styles.nestedCard} aria-label="Suggested focus">
          <p style={styles.pill}>Suggested focus</p>
          <h4 style={styles.focusTitle}>{insight.suggestedFocus.title}</h4>
          <p style={styles.description}>{insight.suggestedFocus.instruction}</p>
          {insight.suggestedFocus.successCheck ? (
            <p style={styles.description}>
              Success check: {insight.suggestedFocus.successCheck}
            </p>
          ) : null}
        </section>
      ) : null}
    </section>
  );
}
