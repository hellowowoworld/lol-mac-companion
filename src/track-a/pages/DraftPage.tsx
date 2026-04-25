import { useState } from "react";
import { ChampionPoolSetup } from "../draft/components/ChampionPoolSetup";
import { DraftForm } from "../draft/components/DraftForm";
import { MatchupContextPanel } from "../draft/components/MatchupContextPanel";
import { RecommendationPreview } from "../draft/components/RecommendationPreview";
import type { ChampionPoolEntry } from "../draft/draft.types";

export function DraftPage() {
  const [pool, setPool] = useState<ChampionPoolEntry[]>([]);
  const [primaryRole, setPrimaryRole] = useState("");
  const [secondaryRole, setSecondaryRole] = useState("");

  return (
    <section className="draft-page">
      <div className="draft-page-header">
        <p className="eyebrow">Track A</p>
        <h2>Draft</h2>
        <p>
          Plan your draft by manually selecting picks and bans to craft a
          winning lineup. This page will guide you through a step-by-step draft
          process with matchup context once implemented.
        </p>
      </div>

      <ChampionPoolSetup
        pool={pool}
        setPool={setPool}
        primaryRole={primaryRole}
        setPrimaryRole={setPrimaryRole}
        secondaryRole={secondaryRole}
        setSecondaryRole={setSecondaryRole}
      />
      <DraftForm />
      <RecommendationPreview
        pool={pool}
        primaryRole={primaryRole}
        secondaryRole={secondaryRole}
      />
      <MatchupContextPanel
        pool={pool}
        primaryRole={primaryRole}
        secondaryRole={secondaryRole}
      />
    </section>
  );
}
