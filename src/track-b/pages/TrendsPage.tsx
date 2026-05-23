import type { CSSProperties } from "react";

type TrendPlaceholder = {
  title: string;
  description: string;
};

const trendPlaceholders: TrendPlaceholder[] = [
  {
    title: "Most common problem",
    description:
      "This will summarize which reflection theme appears most often across reviewed games.",
  },
  {
    title: "Most common next-game focus",
    description:
      "This will show which improvement target you choose most often after games.",
  },
  {
    title: "Champion confidence trend",
    description:
      "This will track how your champion confidence changes over multiple reflections.",
  },
  {
    title: "Mental state trend",
    description:
      "This will surface patterns in how you feel before queueing across reviewed games.",
  },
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
} satisfies Record<string, CSSProperties>;

export function TrendsPage() {
  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <p style={styles.eyebrow}>Track B</p>
        <h1 style={styles.title}>Trends</h1>
        <p style={styles.intro}>
          Trends will appear once multiple reflections are stored and can be
          compared across games.
        </p>
      </header>

      <section style={styles.cardGrid} aria-label="Unavailable trend cards">
        {trendPlaceholders.map((placeholder) => (
          <article key={placeholder.title} style={styles.card}>
            <h2 style={styles.cardTitle}>{placeholder.title}</h2>
            <p style={styles.cardDescription}>{placeholder.description}</p>
            <span style={styles.status}>Waiting for stored reviews</span>
          </article>
        ))}
      </section>

      <p style={styles.note}>
        Persistence and cross-game analysis are coming later. This page does not
        calculate trends or display fake chart data yet.
      </p>
    </main>
  );
}
