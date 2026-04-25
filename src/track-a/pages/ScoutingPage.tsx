import { ScoutingLookupForm } from "../scouting/components/ScoutingLookupForm";

export function ScoutingPage() {
  return (
    <section className="draft-page">
      <div className="draft-page-header">
        <p className="eyebrow">Track A</p>
        <h2>Scouting</h2>
        <p>
          Find and research players before the match. Enter player names
          manually to gather intel and prepare your strategy.
        </p>
      </div>

      <ScoutingLookupForm />
    </section>
  );
}
