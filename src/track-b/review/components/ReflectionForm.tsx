import { useState } from "react";

import type {
  ConfidenceLevel,
  GameFeel,
  MatchResult,
  MentalState,
  NextGameFocus,
  PostGameReflection,
  ReflectionProblem,
  Role,
} from "../review.types";

type ReflectionFormProps = {
  onSubmit: (reflection: PostGameReflection) => void;
};

type OptionalSelectValue<T extends string> = "" | T;

type FormState = {
  champion: string;
  role: Role;
  result: MatchResult;
  gameFeel: GameFeel;
  mainProblem: ReflectionProblem;
  nextGameFocus: NextGameFocus;
  championConfidence: OptionalSelectValue<ConfidenceLevel>;
  preQueueMentalState: OptionalSelectValue<MentalState>;
  whatWentWell: string;
  whatWentWrong: string;
  replayNote: string;
};

type SelectOption<T extends string> = {
  value: T;
  label: string;
};

const initialFormState: FormState = {
  champion: "",
  role: "mid",
  result: "win",
  gameFeel: "competitive",
  mainProblem: "not_sure",
  nextGameFocus: "same_as_last",
  championConfidence: "",
  preQueueMentalState: "",
  whatWentWell: "",
  whatWentWrong: "",
  replayNote: "",
};

const roleOptions: SelectOption<Role>[] = [
  { value: "top", label: "Top" },
  { value: "jungle", label: "Jungle" },
  { value: "mid", label: "Mid" },
  { value: "adc", label: "ADC" },
  { value: "support", label: "Support" },
];

const resultOptions: SelectOption<MatchResult>[] = [
  { value: "win", label: "Win" },
  { value: "loss", label: "Loss" },
];

const gameFeelOptions: SelectOption<GameFeel>[] = [
  { value: "easy", label: "Easy" },
  { value: "competitive", label: "Competitive" },
  { value: "hard", label: "Hard" },
  { value: "unplayable", label: "Unplayable" },
];

const problemOptions: SelectOption<ReflectionProblem>[] = [
  { value: "lane_trading", label: "Lane trading" },
  { value: "farming_gold", label: "Farming and gold" },
  { value: "deaths_caught", label: "Caught out" },
  { value: "map_awareness", label: "Map awareness" },
  { value: "objectives", label: "Objectives" },
  { value: "teamfighting", label: "Teamfighting" },
  { value: "positioning", label: "Positioning" },
  { value: "champion_comfort", label: "Champion comfort" },
  { value: "tilt_focus", label: "Tilt or focus" },
  { value: "not_sure", label: "Not sure" },
];

const focusOptions: SelectOption<NextGameFocus>[] = [
  { value: "safer_early", label: "Safer early game" },
  { value: "better_cs", label: "Better CS" },
  { value: "fewer_deaths", label: "Fewer deaths" },
  { value: "watch_map", label: "Watch map" },
  { value: "play_objectives", label: "Play objectives" },
  { value: "better_fights", label: "Better fights" },
  { value: "simpler_champion", label: "Simpler champion" },
  { value: "mental_reset", label: "Mental reset" },
  { value: "same_as_last", label: "Same as last game" },
];

const confidenceOptions: SelectOption<ConfidenceLevel>[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

const mentalStateOptions: SelectOption<MentalState>[] = [
  { value: "good", label: "Good" },
  { value: "fine", label: "Fine" },
  { value: "frustrated", label: "Frustrated" },
  { value: "autopilot", label: "Autopilot" },
];

const styles = {
  form: {
    display: "grid",
    gap: "20px",
    width: "100%",
  },
  header: {
    display: "grid",
    gap: "6px",
  },
  title: {
    margin: 0,
    fontSize: "1.35rem",
    lineHeight: 1.2,
  },
  helper: {
    margin: 0,
    color: "var(--text-muted)",
  },
  fieldset: {
    display: "grid",
    gap: "14px",
    margin: 0,
    padding: "18px",
    border: "1px solid var(--panel-border)",
    borderRadius: "18px",
    background: "rgba(255, 255, 255, 0.035)",
  },
  legend: {
    padding: "0 6px",
    color: "#f8d488",
    fontWeight: 800,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "14px",
  },
  compactGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "12px",
  },
  label: {
    display: "grid",
    gap: "6px",
    color: "#f5f7fb",
    fontWeight: 700,
  },
  labelText: {
    fontSize: "0.88rem",
  },
  input: {
    width: "100%",
    minHeight: "42px",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "12px",
    background: "rgba(10, 14, 22, 0.72)",
    color: "#f5f7fb",
    padding: "10px 12px",
    outline: "none",
  },
  textarea: {
    width: "100%",
    minHeight: "72px",
    resize: "vertical",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "12px",
    background: "rgba(10, 14, 22, 0.72)",
    color: "#f5f7fb",
    padding: "10px 12px",
    outline: "none",
  },
  error: {
    margin: 0,
    color: "#ffb4a8",
    fontSize: "0.9rem",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
  },
  submitButton: {
    minHeight: "44px",
    border: "1px solid rgba(217, 164, 65, 0.48)",
    borderRadius: "14px",
    background: "rgba(217, 164, 65, 0.2)",
    color: "#ffe0a1",
    cursor: "pointer",
    fontWeight: 800,
    padding: "0 16px",
  },
  resetButton: {
    minHeight: "44px",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "14px",
    background: "rgba(255, 255, 255, 0.04)",
    color: "#dde5f0",
    cursor: "pointer",
    fontWeight: 800,
    padding: "0 16px",
  },
} satisfies Record<string, React.CSSProperties>;

function trimOptional(value: string): string | undefined {
  const trimmedValue = value.trim();
  return trimmedValue ? trimmedValue : undefined;
}

export function ReflectionForm(props: ReflectionFormProps) {
  const { onSubmit } = props;
  const [form, setForm] = useState<FormState>(initialFormState);
  const [championError, setChampionError] = useState("");

  function updateField<TField extends keyof FormState>(
    field: TField,
    value: FormState[TField],
  ) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const champion = form.champion.trim();
    if (!champion) {
      setChampionError("Add the champion you played.");
      return;
    }

    setChampionError("");
    onSubmit({
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      champion,
      role: form.role,
      result: form.result,
      gameFeel: form.gameFeel,
      mainProblem: form.mainProblem,
      nextGameFocus: form.nextGameFocus,
      championConfidence: form.championConfidence || undefined,
      preQueueMentalState: form.preQueueMentalState || undefined,
      whatWentWell: trimOptional(form.whatWentWell),
      whatWentWrong: trimOptional(form.whatWentWrong),
      replayNote: trimOptional(form.replayNote),
    });
  }

  function handleReset() {
    setForm(initialFormState);
    setChampionError("");
  }

  return (
    <form style={styles.form} onSubmit={handleSubmit} noValidate>
      <div style={styles.header}>
        <h3 style={styles.title}>Fast post-game reflection</h3>
        <p style={styles.helper}>
          Capture the useful read from this match while it is still fresh.
        </p>
      </div>

      <fieldset style={styles.fieldset}>
        <legend style={styles.legend}>Match read</legend>
        <div style={styles.grid}>
          <label style={styles.label}>
            <span style={styles.labelText}>Champion played</span>
            <input
              aria-invalid={championError ? "true" : "false"}
              aria-describedby={championError ? "champion-error" : undefined}
              style={styles.input}
              type="text"
              value={form.champion}
              onChange={(event) => {
                updateField("champion", event.target.value);
                if (championError) {
                  setChampionError("");
                }
              }}
              placeholder="Ahri, Jinx, Lee Sin..."
            />
            {championError ? (
              <p id="champion-error" style={styles.error}>
                {championError}
              </p>
            ) : null}
          </label>

          <label style={styles.label}>
            <span style={styles.labelText}>Role</span>
            <select
              style={styles.input}
              value={form.role}
              onChange={(event) =>
                updateField("role", event.target.value as Role)
              }
            >
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label style={styles.label}>
            <span style={styles.labelText}>Result</span>
            <select
              style={styles.input}
              value={form.result}
              onChange={(event) =>
                updateField("result", event.target.value as MatchResult)
              }
            >
              {resultOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label style={styles.label}>
            <span style={styles.labelText}>Game feel</span>
            <select
              style={styles.input}
              value={form.gameFeel}
              onChange={(event) =>
                updateField("gameFeel", event.target.value as GameFeel)
              }
            >
              {gameFeelOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label style={styles.label}>
            <span style={styles.labelText}>Main problem</span>
            <select
              style={styles.input}
              value={form.mainProblem}
              onChange={(event) =>
                updateField(
                  "mainProblem",
                  event.target.value as ReflectionProblem,
                )
              }
            >
              {problemOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label style={styles.label}>
            <span style={styles.labelText}>Main focus for next game</span>
            <select
              style={styles.input}
              value={form.nextGameFocus}
              onChange={(event) =>
                updateField(
                  "nextGameFocus",
                  event.target.value as NextGameFocus,
                )
              }
            >
              {focusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </fieldset>

      <fieldset style={styles.fieldset}>
        <legend style={styles.legend}>Optional notes</legend>
        <div style={styles.compactGrid}>
          <label style={styles.label}>
            <span style={styles.labelText}>Champion confidence</span>
            <select
              style={styles.input}
              value={form.championConfidence}
              onChange={(event) =>
                updateField(
                  "championConfidence",
                  event.target.value as OptionalSelectValue<ConfidenceLevel>,
                )
              }
            >
              <option value="">Skip</option>
              {confidenceOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label style={styles.label}>
            <span style={styles.labelText}>Pre-queue mental state</span>
            <select
              style={styles.input}
              value={form.preQueueMentalState}
              onChange={(event) =>
                updateField(
                  "preQueueMentalState",
                  event.target.value as OptionalSelectValue<MentalState>,
                )
              }
            >
              <option value="">Skip</option>
              {mentalStateOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label style={styles.label}>
            <span style={styles.labelText}>What went well</span>
            <textarea
              style={styles.textarea}
              value={form.whatWentWell}
              onChange={(event) =>
                updateField("whatWentWell", event.target.value)
              }
              placeholder="One quick win from the game"
              rows={3}
            />
          </label>

          <label style={styles.label}>
            <span style={styles.labelText}>What went wrong</span>
            <textarea
              style={styles.textarea}
              value={form.whatWentWrong}
              onChange={(event) =>
                updateField("whatWentWrong", event.target.value)
              }
              placeholder="One thing to clean up"
              rows={3}
            />
          </label>

          <label style={styles.label}>
            <span style={styles.labelText}>One sentence replay note</span>
            <textarea
              style={styles.textarea}
              value={form.replayNote}
              onChange={(event) => updateField("replayNote", event.target.value)}
              placeholder="Timestamp or moment to revisit"
              rows={3}
            />
          </label>
        </div>
      </fieldset>

      <div style={styles.actions}>
        <button style={styles.submitButton} type="submit">
          Create placeholder review
        </button>
        <button style={styles.resetButton} type="button" onClick={handleReset}>
          Reset
        </button>
      </div>
    </form>
  );
}
