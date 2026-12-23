const ICON_THEMES = ["icon-blue", "icon-orange", "icon-green", "icon-pink", "icon-indigo"];

function getInitial(title) {
  const match = title.match(/[A-Za-z0-9]/);
  return match ? match[0].toUpperCase() : "M";
}

function getDescription(matchCount, totalSelected) {
  if (totalSelected > 1 && matchCount > 1) {
    return `similar to ${matchCount} of your selected movies`;
  }

  return "users like you rated it highly";
}

function RecommendationCard({ movie, index, totalSelected }) {
  const iconTheme = ICON_THEMES[index % ICON_THEMES.length];
  const initial = getInitial(movie.title);
  const percentage = Math.min(
    100,
    Math.max(0, Math.round(movie.similarity_score * 100))
  );
  const description = getDescription(movie.match_count, totalSelected);

  return (
    <article className="recommendation-card">
      <div className={`movie-icon ${iconTheme}`} aria-hidden="true">
        {initial}
      </div>

      <div className="recommendation-info">
        <h3 className="recommendation-title">{movie.title}</h3>
        <p className="recommendation-subtitle">{description}</p>
      </div>

      <div className="similarity-meter">
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Similarity score for ${movie.title}`}
        >
          <div
            className="progress-fill"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <span className="similarity-percent">{percentage}%</span>
      </div>
    </article>
  );
}

export default RecommendationCard;
