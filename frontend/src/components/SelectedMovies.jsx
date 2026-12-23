const CHIP_THEMES = ["chip-blue", "chip-orange", "chip-green", "chip-pink", "chip-violet"];

function SelectedMovies({ selectedMovies, onRemoveMovie }) {
  return (
    <section className="selected-section" aria-label="Selected movies">
      <p className="section-label">Because you liked</p>

      {selectedMovies.length === 0 ? (
        <p className="selected-empty-hint">
          No movies selected yet. Search above to pick one or more favorites.
        </p>
      ) : (
        <div className="chip-list">
          {selectedMovies.map((movie, index) => {
            const themeClass = CHIP_THEMES[index % CHIP_THEMES.length];

            return (
              <span key={movie.movie_id} className={`movie-chip ${themeClass}`}>
                <span className="chip-dot" aria-hidden="true" />
                <span className="chip-title">{movie.title}</span>
                <button
                  type="button"
                  className="chip-remove"
                  onClick={() => onRemoveMovie(movie.movie_id)}
                  aria-label={`Remove ${movie.title}`}
                >
                  &times;
                </button>
              </span>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default SelectedMovies;
