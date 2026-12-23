import { useEffect, useRef, useState } from "react";
import {
  extractErrorMessage,
  searchMoviesWithMeta
} from "../services/movieService";

const MAX_DROPDOWN_RESULTS = 25;

function MovieSearch({ selectedMovies, onSelectMovie }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [matchedGenres, setMatchedGenres] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      setResults([]);
      setTotalCount(0);
      setMatchedGenres([]);
      setErrorMessage("");
      setIsSearching(false);
      return;
    }

    let isCancelled = false;

    const timer = setTimeout(async () => {
      setIsSearching(true);
      setErrorMessage("");

      try {
        const searchData = await searchMoviesWithMeta(trimmedQuery);

        if (!isCancelled) {
          setResults(searchData.movies.slice(0, MAX_DROPDOWN_RESULTS));
          setTotalCount(searchData.count);
          setMatchedGenres(searchData.matchedGenres);
          setIsDropdownOpen(true);
        }
      } catch (error) {
        if (!isCancelled) {
          setResults([]);
          setTotalCount(0);
          setMatchedGenres([]);
          setErrorMessage(
            extractErrorMessage(error, "Unable to search movies right now.")
          );
          setIsDropdownOpen(true);
        }
      } finally {
        if (!isCancelled) {
          setIsSearching(false);
        }
      }
    }, 250);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  function isMovieSelected(movieId) {
    return selectedMovies.some((movie) => movie.movie_id === movieId);
  }

  function handleSelect(movie) {
    if (isMovieSelected(movie.movie_id)) {
      return;
    }

    onSelectMovie(movie);
    setQuery("");
    setResults([]);
    setTotalCount(0);
    setMatchedGenres([]);
    setIsDropdownOpen(false);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      setIsDropdownOpen(false);
    }
  }

  const trimmedQuery = query.trim();
  const showDropdown = isDropdownOpen && trimmedQuery.length > 0;
  const hasMoreResults = totalCount > results.length;

  return (
    <div className="movie-search" ref={containerRef}>
      <div className="search-input-wrapper">
        <svg
          className="search-icon"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M9 15.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM14 14l3.5 3.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <input
          type="text"
          className="search-input"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsDropdownOpen(true);
          }}
          onFocus={() => {
            if (trimmedQuery) {
              setIsDropdownOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search by movie title or genre (e.g. Toy Story, Action, Comedy)..."
          aria-label="Search movies by title or genre"
        />

        {isSearching && (
          <span className="search-spinner" aria-label="Searching movies" />
        )}
      </div>

      {showDropdown && (
        <div className="search-dropdown" role="listbox">
          {errorMessage && (
            <div className="dropdown-message dropdown-error">
              {errorMessage}
            </div>
          )}

          {!errorMessage && isSearching && results.length === 0 && (
            <div className="dropdown-message">Searching movies...</div>
          )}

          {!errorMessage && !isSearching && results.length === 0 && (
            <div className="dropdown-message">
              No movies found for &ldquo;{trimmedQuery}&rdquo;. Try a movie title or genre like Action, Comedy, Horror, or Drama.
            </div>
          )}

          {!errorMessage && results.length > 0 && (matchedGenres.length > 0 || hasMoreResults) && (
            <div className="dropdown-summary">
              {matchedGenres.length > 0
                ? `Genre: ${matchedGenres.join(", ")} · `
                : ""}
              {hasMoreResults
                ? `Showing ${results.length} of ${totalCount} matching movies`
                : `${totalCount} matching ${totalCount === 1 ? "movie" : "movies"}`}
            </div>
          )}

          {!errorMessage &&
            results.map((movie) => {
              const alreadyAdded = isMovieSelected(movie.movie_id);
              const genreText =
                Array.isArray(movie.genres) && movie.genres.length > 0
                  ? movie.genres.join(" · ")
                  : "";

              return (
                <button
                  key={movie.movie_id}
                  type="button"
                  className={`dropdown-item ${alreadyAdded ? "dropdown-item-added" : ""}`}
                  onClick={() => handleSelect(movie)}
                  disabled={alreadyAdded}
                  role="option"
                  aria-selected={alreadyAdded}
                >
                  <span className="dropdown-item-info">
                    <span className="dropdown-item-title">{movie.title}</span>
                    {genreText && (
                      <span className="dropdown-item-genres">{genreText}</span>
                    )}
                  </span>
                  {alreadyAdded && (
                    <span className="dropdown-item-badge">Added</span>
                  )}
                </button>
              );
            })}
        </div>
      )}
    </div>
  );
}

export default MovieSearch;
