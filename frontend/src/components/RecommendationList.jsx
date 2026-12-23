import RecommendationCard from "./RecommendationCard";

function RecommendationList({
  recommendations,
  selectedCount,
  isLoading,
  errorMessage
}) {
  return (
    <section className="recommendations-section" aria-label="Recommended movies">
      <div className="recommendations-header">
        <h2 className="recommendations-heading">Recommended for you</h2>
        {selectedCount > 1 && !isLoading && recommendations.length > 0 && (
          <span className="recommendations-note">
            Combined average from {selectedCount} movies
          </span>
        )}
      </div>

      {errorMessage && (
        <div className="state-box state-error" role="alert">
          {errorMessage}
        </div>
      )}

      {!errorMessage && selectedCount === 0 && (
        <div className="state-box state-empty">
          <p className="state-title">Pick a movie you enjoyed to get started</p>
          <p className="state-description">
            Search for movies like <strong>Toy Story (1995)</strong> or{" "}
            <strong>Star Wars (1977)</strong> to see personalized matches.
          </p>
        </div>
      )}

      {!errorMessage && selectedCount > 0 && isLoading && (
        <div className="state-box state-loading" role="status">
          <span className="loading-spinner" aria-hidden="true" />
          <span>Finding your best movie matches...</span>
        </div>
      )}

      {!errorMessage &&
        selectedCount > 0 &&
        !isLoading &&
        recommendations.length === 0 && (
          <div className="state-box state-empty">
            <p className="state-title">No additional recommendations found</p>
            <p className="state-description">
              Try selecting a different movie or removing one of your current selections.
            </p>
          </div>
        )}

      {!errorMessage &&
        selectedCount > 0 &&
        !isLoading &&
        recommendations.length > 0 && (
          <div className="recommendation-list">
            {recommendations.map((movie, index) => (
              <RecommendationCard
                key={movie.movie_id}
                movie={movie}
                index={index}
                totalSelected={selectedCount}
              />
            ))}
          </div>
        )}
    </section>
  );
}

export default RecommendationList;
