import pickle
import os
import pandas as pd
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity


def recommend_movies(movie_title, top_n=5):

    movie_match = movies[
        movies["title"].str.lower() == movie_title.lower()
    ]

    if movie_match.empty:
        print("Movie not found!")
        return

    movie_id = movie_match.iloc[0]["movie_id"]

    similar_movies = movie_similarity_df[movie_id]

    similar_movies = similar_movies.sort_values(
        ascending=False
    )

    similar_movies = similar_movies.drop(movie_id)

    recommendations = similar_movies.head(top_n)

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


ratings = pd.read_csv(
    "dataset/u.data",
    sep="\t",
    names=["user_id", "movie_id", "rating", "timestamp"]
)

genre_names = [
    "unknown", "Action", "Adventure", "Animation", "Children",
    "Comedy", "Crime", "Documentary", "Drama", "Fantasy",
    "Film-Noir", "Horror", "Musical", "Mystery", "Romance",
    "Sci-Fi", "Thriller", "War", "Western"
]

column_names = [
    "movie_id", "title", "release_date",
    "video_release_date", "imdb_url"
] + genre_names

movies = pd.read_csv(
    "dataset/u.item",
    sep="|",
    encoding="latin-1",
    names=column_names,
    header=None
)

print("Ratings Dataset:")
print(ratings.head())

print("\nMovies Dataset:")
print(movies[["movie_id", "title"] + genre_names].head())

print("\nRatings Shape:", ratings.shape)
print("Movies Shape:", movies.shape)

print("\nAvailable Genres:")
print(genre_names)

data = pd.merge(
    ratings,
    movies,
    on="movie_id",
    how="inner"
)

print("\nMerged Dataset:")
print(data.head())

print("\nMerged Dataset Shape:", data.shape)

print("\nMissing Values:")
print(data.isnull().sum())


user_movie_matrix = data.pivot_table(
    index="user_id",
    columns="movie_id",
    values="rating"
).fillna(0)

print("\nUser-Movie Matrix:")
print(user_movie_matrix.head())

print("\nMatrix Shape:", user_movie_matrix.shape)

movie_similarity = cosine_similarity(user_movie_matrix.T)

movie_similarity_df = pd.DataFrame(
    movie_similarity,
    index=user_movie_matrix.columns,
    columns=user_movie_matrix.columns
)

print("\nMovie Similarity Matrix:")
print(movie_similarity_df.iloc[:5, :5])

print("\nSimilarity Matrix Shape:", movie_similarity_df.shape)

print("\nMovie Recommendations:")
print(recommend_movies("Toy Story (1995)"))


os.makedirs("model", exist_ok=True)

model_data = {
    "movie_similarity": movie_similarity_df,
    "movies": movies[["movie_id", "title"] + genre_names]
}

with open("model/movie_recommender.pkl", "wb") as file:
    pickle.dump(model_data, file)

print("\nModel saved successfully!")
