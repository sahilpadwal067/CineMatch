import axios from "axios";

const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const API_BASE_URL = (
  configuredApiBaseUrl || "http://127.0.0.1:5000/api"
).replace(/\/+$/, "");

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

export function extractErrorMessage(error, fallbackMessage) {
  if (error.response && error.response.data && error.response.data.error) {
    return error.response.data.error;
  }

  if (error.request) {
    return `Cannot connect to the backend server at ${API_BASE_URL}.`;
  }

  return fallbackMessage;
}

export async function checkHealth() {
  const response = await apiClient.get("/health");
  return response.data;
}

export async function getAllMovies() {
  const response = await apiClient.get("/movies");
  return response.data.movies;
}

export async function searchMovies(query) {
  const response = await apiClient.get("/movies/search", {
    params: { q: query }
  });

  return response.data.movies;
}

export async function searchMoviesWithMeta(query) {
  const response = await apiClient.get("/movies/search", {
    params: { q: query }
  });

  return {
    movies: response.data.movies || [],
    count: typeof response.data.count === "number" ? response.data.count : 0,
    matchedGenres: Array.isArray(response.data.matched_genres)
      ? response.data.matched_genres
      : []
  };
}

export async function getRecommendations(movieTitle, topN = 5) {
  const response = await apiClient.post("/recommend", {
    movie_title: movieTitle,
    top_n: topN
  });

  return response.data.recommendations;
}

export async function getCombinedRecommendations(selectedMovies, topN = 5) {
  if (selectedMovies.length === 0) {
    return [];
  }

  const candidateCount = Math.max(20, topN + selectedMovies.length * 5);

  const selectedIds = new Set(
    selectedMovies.map((movie) => movie.movie_id)
  );

  const allResponses = await Promise.all(
    selectedMovies.map((movie) =>
      getRecommendations(movie.title, candidateCount)
    )
  );

  const scoreMap = new Map();

  for (const movieList of allResponses) {
    for (const movie of movieList) {
      if (selectedIds.has(movie.movie_id)) {
        continue;
      }

      const existing = scoreMap.get(movie.movie_id);

      if (existing) {
        existing.totalScore += movie.similarity_score;
        existing.matchCount += 1;
      } else {
        scoreMap.set(movie.movie_id, {
          movie_id: movie.movie_id,
          title: movie.title,
          totalScore: movie.similarity_score,
          matchCount: 1
        });
      }
    }
  }

  const combinedResults = Array.from(scoreMap.values()).map((entry) => ({
    movie_id: entry.movie_id,
    title: entry.title,
    similarity_score: entry.totalScore / entry.matchCount,
    match_count: entry.matchCount
  }));

  combinedResults.sort(
    (first, second) => second.similarity_score - first.similarity_score
  );

  return combinedResults.slice(0, topN);
}
