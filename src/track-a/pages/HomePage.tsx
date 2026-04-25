import { Link } from "react-router-dom";

export function HomePage() {
  return (
    <section className="placeholder-panel">
      <div className="placeholder-copy">
        <p className="eyebrow">Overview</p>
        <h2>LOL Companion</h2>
        <p>
          Get ready for your next match with focused tools for drafting,
          scouting, reviewing, and tracking your progress.
        </p>

        <div className="track-list" aria-label="Product tracks">
          <div>
            <strong>Track A</strong>
            <span>Draft and scouting</span>
          </div>
          <div>
            <strong>Track B</strong>
            <span>Review and trends</span>
          </div>
        </div>

        <Link className="primary-link" to="/draft">
          Start drafting now
        </Link>
      </div>
    </section>
  );
}
