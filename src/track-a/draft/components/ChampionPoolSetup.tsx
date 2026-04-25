import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { ChampionPoolEntry } from "../draft.types";

const roleOptions = ["Top", "Jungle", "Mid", "ADC", "Support"];

type ChampionPoolSetupProps = {
  pool: ChampionPoolEntry[];
  setPool: Dispatch<SetStateAction<ChampionPoolEntry[]>>;
  primaryRole: string;
  setPrimaryRole: Dispatch<SetStateAction<string>>;
  secondaryRole: string;
  setSecondaryRole: Dispatch<SetStateAction<string>>;
};

export function ChampionPoolSetup(props: ChampionPoolSetupProps) {
  const {
    pool,
    setPool,
    primaryRole,
    setPrimaryRole,
    secondaryRole,
    setSecondaryRole
  } = props;
  const [championName, setChampionName] = useState("");
  const [championRole, setChampionRole] = useState("");
  const [rating, setRating] = useState("3");

  const addEntry = () => {
    const trimmedName = championName.trim();

    if (!trimmedName || !championRole || !rating) {
      return;
    }

    setPool((currentPool) => [
      ...currentPool,
      {
        id: Date.now(),
        championName: trimmedName,
        role: championRole,
        rating: Number(rating)
      }
    ]);
    setChampionName("");
    setChampionRole("");
    setRating("3");
  };

  const removeEntry = (id: number) => {
    setPool((currentPool) => currentPool.filter((entry) => entry.id !== id));
  };

  return (
    <section className="draft-card" aria-labelledby="champion-pool-setup-title">
      <div className="draft-card-header">
        <div>
          <p className="eyebrow">Preparation</p>
          <h3 id="champion-pool-setup-title">Champion Pool Setup</h3>
        </div>
        <span className="draft-status">Local state</span>
      </div>

      <div className="champion-setup-grid">
        <label className="draft-input-label">
          <span>Primary Role</span>
          <select
            value={primaryRole}
            onChange={(event) => setPrimaryRole(event.target.value)}
          >
            <option value="">Choose a role</option>
            {roleOptions.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </label>

        <label className="draft-input-label">
          <span>Secondary Role</span>
          <select
            value={secondaryRole}
            onChange={(event) => setSecondaryRole(event.target.value)}
          >
            <option value="">Choose a role</option>
            {roleOptions.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="champion-entry-form">
        <label className="draft-input-label">
          <span>Champion</span>
          <input
            type="text"
            value={championName}
            onChange={(event) => setChampionName(event.target.value)}
            placeholder="Champion name"
          />
        </label>

        <label className="draft-input-label">
          <span>Role</span>
          <select
            value={championRole}
            onChange={(event) => setChampionRole(event.target.value)}
          >
            <option value="">Choose a role</option>
            {roleOptions.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </label>

        <label className="draft-input-label">
          <span>Comfort</span>
          <input
            type="number"
            value={rating}
            min={1}
            max={5}
            onChange={(event) => setRating(event.target.value)}
          />
        </label>

        <button type="button" className="draft-action-button" onClick={addEntry}>
          Add to Pool
        </button>
      </div>

      <div className="champion-pool-table-wrap">
        {pool.length === 0 ? (
          <p className="draft-helper-text">No champions saved yet.</p>
        ) : (
          <table className="champion-pool-table">
            <thead>
              <tr>
                <th>Champion</th>
                <th>Role</th>
                <th>Comfort</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pool.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.championName}</td>
                  <td>{entry.role}</td>
                  <td>{entry.rating}/5</td>
                  <td>
                    <button
                      type="button"
                      className="draft-remove-button"
                      onClick={() => removeEntry(entry.id)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
