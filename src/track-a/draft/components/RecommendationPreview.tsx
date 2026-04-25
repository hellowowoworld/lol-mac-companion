import { getDraftRecommendations } from "../draft.domain";
import type { ChampionPoolEntry } from "../draft.types";

type RecommendationPreviewProps = {
  pool: ChampionPoolEntry[];
  primaryRole: string;
  secondaryRole: string;
};

export function RecommendationPreview(props: RecommendationPreviewProps) {
  const { pool, primaryRole, secondaryRole } = props;
  const recommendations = getDraftRecommendations(pool, primaryRole, secondaryRole);

  return (
    <section className="draft-card" aria-labelledby="recommendation-title">
      <div className="draft-card-header">
        <div>
          <p className="eyebrow">Preview</p>
          <h3 id="recommendation-title">Recommendation Preview</h3>
        </div>
        <span className="draft-status">Pool based</span>
      </div>

      {recommendations.length === 0 ? (
        <p className="draft-helper-text">
          Add champions to your pool to see recommendations.
        </p>
      ) : (
        <ol className="recommendation-list">
          {recommendations.map((recommendation) => (
            <li key={recommendation.champion}>
              <strong>{recommendation.champion}</strong>
              <span>{recommendation.reason}</span>
            </li>
          ))}
        </ol>
      )}

      <p className="draft-helper-text">
        These recommendations are based solely on your saved champion pool.
        Scoring is placeholder logic.
      </p>
    </section>
  );
}
