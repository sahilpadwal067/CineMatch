import { useEffect, useState } from "react";
import Header from "./components/Header";
import MovieSearch from "./components/MovieSearch";
import RecommendationList from "./components/RecommendationList";
import SelectedMovies from "./components/SelectedMovies";
import {
  extractErrorMessage,
  getCombinedRecommendations
} from "./services/movieService";

function App() {
  const [selectedMovies, setSelectedMovies] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (selectedMovies.length === 0) {
      setRecommendations([]);
      setErrorMessage("");
      setIsLoading(false);
      return;
    }

    let isCancelled = false;

    async function fetchRecommendations() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const results = await getCombinedRecommendations(selectedMovies, 5);

        if (!isCancelled) {
          setRecommendations(results);
        }
      } catch (error) {
        if (!isCancelled) {
          setRecommendations([]);
          setErrorMessage(
            extractErrorMessage(
              error,
              "Could not load movie recommendations."
            )
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchRecommendations();

    return () => {
      isCancelled = true;
    };
  }, [selectedMovies]);

  function handleSelectMovie(movie) {
    setSelectedMovies((currentMovies) => {
      const alreadySelected = currentMovies.some(
        (item) => item.movie_id === movie.movie_id
      );

      if (alreadySelected) {
        return currentMovies;
      }

      return [...currentMovies, movie];
    });
  }

  function handleRemoveMovie(movieId) {
    setSelectedMovies((currentMovies) =>
      currentMovies.filter((movie) => movie.movie_id !== movieId)
    );
  }

  return (
    <div className="page-shell">
      <Header />

      <main className="app-window">
        <div className="window-bar">
          <div className="window-dots" aria-hidden="true">
            <span className="window-dot dot-red" />
            <span className="window-dot dot-yellow" />
            <span className="window-dot dot-green" />
          </div>
        </div>

        <div className="window-body">
          <MovieSearch
            selectedMovies={selectedMovies}
            onSelectMovie={handleSelectMovie}
          />

          <SelectedMovies
            selectedMovies={selectedMovies}
            onRemoveMovie={handleRemoveMovie}
          />

          <RecommendationList
            recommendations={recommendations}
            selectedCount={selectedMovies.length}
            isLoading={isLoading}
            errorMessage={errorMessage}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
