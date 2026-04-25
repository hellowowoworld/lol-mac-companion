import { useState } from "react";
import { mockScoutingLookup } from "../../../core/providers/riot.mock";
import type { ScoutingResult } from "../scouting.types";

const regions = ["NA", "EUW", "EUNE", "KR", "BR"];

export function ScoutingLookupForm() {
  const [riotId, setRiotId] = useState("");
  const [tagLine, setTagLine] = useState("");
  const [region, setRegion] = useState("NA");
  const [result, setResult] = useState<ScoutingResult | null>(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = () => {
    setSearched(true);
    setResult(mockScoutingLookup(riotId, tagLine, region));
  };

  return (
    <section className="draft-card" aria-labelledby="scouting-lookup-title">
      <div className="draft-card-header">
        <div>
          <p className="eyebrow">Manual Lookup</p>
          <h3 id="scouting-lookup-title">Player Search</h3>
        </div>
        <span className="draft-status">Mock data</span>
      </div>

      <div className="scouting-form-grid">
        <label className="draft-input-label">
          <span>Riot ID / Player Name</span>
          <input
            type="text"
            value={riotId}
            onChange={(event) => setRiotId(event.target.value)}
            placeholder="Enter player name"
          />
        </label>

        <label className="draft-input-label">
          <span>Tag Line</span>
          <input
            type="text"
            value={tagLine}
            onChange={(event) => setTagLine(event.target.value)}
            placeholder="1234"
          />
        </label>

        <label className="draft-input-label">
          <span>Region</span>
          <select
            value={region}
            onChange={(event) => setRegion(event.target.value)}
          >
            {regions.map((regionOption) => (
              <option key={regionOption} value={regionOption}>
                {regionOption}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="draft-action-button"
          onClick={handleSearch}
        >
          Search
        </button>
      </div>

      {!searched && (
        <p className="draft-helper-text">
          Enter a Riot ID, tag line, and region to look up a player. This is a
          manual mock lookup with no automatic detection or threat analysis.
        </p>
      )}

      {searched && result && (
        <div className="scouting-result-grid">
          <ScoutingResultList
            title="Most Played Champions"
            items={result.mostPlayedChampions}
          />
          <ScoutingResultList title="Likely Roles" items={result.likelyRoles} />
          <ScoutingResultList
            title="Recent Activity"
            items={result.recentActivity}
          />
        </div>
      )}
    </section>
  );
}

type ScoutingResultListProps = {
  title: string;
  items: string[];
};

function ScoutingResultList(props: ScoutingResultListProps) {
  const { title, items } = props;

  return (
    <section className="scouting-result-card">
      <h4>{title}</h4>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
