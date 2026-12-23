
import pickle
import pandas as pd

with open("model/movie_recommender.pkl", "rb") as file:
    model_data = pickle.load(file)

movie_similarity_df = model_data["movie_similarity"]
movies = model_data["movies"]


def recommend_movies(movie_title, top_n=5):

    movie_match = movies[
        movies["title"].str.lower() == movie_title.lower()
    ]

    if movie_match.empty:
        return "Movie not found!"

    movie_id = movie_match.iloc[0]["movie_id"]

    similar_movies = movie_similarity_df[movie_id]

    similar_movies = similar_movies.drop(movie_id)

    recommendations = similar_movies.sort_values(
        ascending=False
    ).head(top_n)

    result = movies[
        movies["movie_id"].isin(recommendations.index)
    ][["movie_id", "title"]].copy()

    result["similarity_score"] = result["movie_id"].map(
        recommendations
    )

    result = result.sort_values(
        by="similarity_score",
        ascending=False
    )

    return result


print(recommend_movies("Toy Story (1995)"))
