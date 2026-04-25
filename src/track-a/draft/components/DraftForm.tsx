import type { Dispatch, SetStateAction } from "react";
import { useState } from "react";

const draftSlots = Array.from({ length: 5 }, (_, index) => index);

type DraftInputSectionProps = {
  title: string;
  values: string[];
  placeholder: string;
  onChange: (index: number, value: string) => void;
};

function DraftInputSection(props: DraftInputSectionProps) {
  const { title, values, placeholder, onChange } = props;

  return (
    <fieldset className="draft-fieldset">
      <legend>{title}</legend>
      <div className="draft-slot-grid">
        {draftSlots.map((index) => (
          <label key={index} className="draft-input-label">
            <span>{index + 1}</span>
            <input
              type="text"
              value={values[index]}
              onChange={(event) => onChange(index, event.target.value)}
              placeholder={`${placeholder} ${index + 1}`}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function DraftForm() {
  const [myRole, setMyRole] = useState("");
  const [allyPicks, setAllyPicks] = useState<string[]>(Array(5).fill(""));
  const [enemyPicks, setEnemyPicks] = useState<string[]>(Array(5).fill(""));
  const [allyBans, setAllyBans] = useState<string[]>(Array(5).fill(""));
  const [enemyBans, setEnemyBans] = useState<string[]>(Array(5).fill(""));

  const updateSlot =
    (setter: Dispatch<SetStateAction<string[]>>) =>
    (index: number, value: string) => {
      setter((currentValues) =>
        currentValues.map((currentValue, currentIndex) =>
          currentIndex === index ? value : currentValue
        )
      );
    };

  return (
    <section className="draft-card" aria-labelledby="draft-inputs-title">
      <div className="draft-card-header">
        <div>
          <p className="eyebrow">Manual Input</p>
          <h3 id="draft-inputs-title">Draft Inputs</h3>
        </div>
        <span className="draft-status">Client-side only</span>
      </div>

      <label className="draft-role-field">
        <span>My Role</span>
        <input
          type="text"
          value={myRole}
          onChange={(event) => setMyRole(event.target.value)}
          placeholder="Top, Jungle, Mid, ADC, or Support"
        />
      </label>

      <div className="draft-form-grid">
        <DraftInputSection
          title="Ally Picks"
          values={allyPicks}
          placeholder="Ally pick"
          onChange={updateSlot(setAllyPicks)}
        />
        <DraftInputSection
          title="Enemy Picks"
          values={enemyPicks}
          placeholder="Enemy pick"
          onChange={updateSlot(setEnemyPicks)}
        />
        <DraftInputSection
          title="Ally Bans"
          values={allyBans}
          placeholder="Ally ban"
          onChange={updateSlot(setAllyBans)}
        />
        <DraftInputSection
          title="Enemy Bans"
          values={enemyBans}
          placeholder="Enemy ban"
          onChange={updateSlot(setEnemyBans)}
        />
      </div>

      <section className="champion-pool" aria-labelledby="champion-pool-title">
        <div>
          <h3 id="champion-pool-title">Saved Champion Pool</h3>
          <p>Your preferred champions will appear here for quick selection.</p>
        </div>
        <ul>
          <li>Aatrox</li>
          <li>Leona</li>
          <li>Vayne</li>
        </ul>
      </section>
    </section>
  );
}
