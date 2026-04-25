import { getMatchupContext } from "../draft.domain";
import type { ChampionPoolEntry } from "../draft.types";

type MatchupContextPanelProps = {
  pool: ChampionPoolEntry[];
  primaryRole: string;
  secondaryRole: string;
};

export function MatchupContextPanel(props: MatchupContextPanelProps) {
  const { pool, primaryRole, secondaryRole } = props;
  const context = getMatchupContext(pool, primaryRole, secondaryRole);

  return (
    <section className="draft-card" aria-labelledby="matchup-context-title">
      <div className="draft-card-header">
        <div>
          <p className="eyebrow">Context</p>
          <h3 id="matchup-context-title">Matchup &amp; Context Notes</h3>
        </div>
        <span className="draft-status">Placeholder</span>
      </div>

      <dl className="matchup-context-list">
        <div>
          <dt>Lane Matchup Notes</dt>
          <dd>{context.laneMatchups}</dd>
        </div>
        <div>
          <dt>Team Composition Concerns</dt>
          <dd>{context.teamComp}</dd>
        </div>
        <div>
          <dt>Threat Warnings</dt>
          <dd>{context.threats}</dd>
        </div>
        <div>
          <dt>Synergy Notes</dt>
          <dd>{context.synergies}</dd>
        </div>
      </dl>
    </section>
  );
}
