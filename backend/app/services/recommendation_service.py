import pickle


def load_model(model_path):
    if not model_path.exists():
        raise FileNotFoundError(f"Model file not found at: {model_path}")

    with open(model_path, "rb") as file:
        model_data = pickle.load(file)

    if not isinstance(model_data, dict):
        raise ValueError("Model file must contain a dictionary.")

    required_keys = ["movie_similarity", "movies"]
    for key in required_keys:
        if key not in model_data:
            raise ValueError(f"Model file is missing required key: '{key}'")

    return model_data


def get_genre_columns(movies_df):
    return [
        column
        for column in movies_df.columns
        if column not in ("movie_id", "title")
    ]


def normalize_genre_name(value):
    return value.strip().lower().replace("-", " ")


def get_movie_genres(row, genre_columns):
    return [genre for genre in genre_columns if int(row[genre]) == 1]


def format_movie_list(movies_df):
    genre_columns = get_genre_columns(movies_df)
    movies = []

    for _, row in movies_df.iterrows():
        movie = {
            "movie_id": int(row["movie_id"]),
            "title": str(row["title"])
        }

        if genre_columns:
            movie["genres"] = get_movie_genres(row, genre_columns)

        movies.append(movie)

    return movies


def get_all_movies(movies_df):
    sorted_movies = movies_df.sort_values(by="movie_id")
    return format_movie_list(sorted_movies)


def search_movies_by_title(movies_df, query):
    matching_movies = movies_df[
        movies_df["title"].str.contains(
            query,
            case=False,
            na=False,
            regex=False
        )
    ]

    sorted_movies = matching_movies.sort_values(by="title")
    return format_movie_list(sorted_movies)


def search_movies_by_title_or_genre(movies_df, query):
    cleaned_query = query.strip()

    if not cleaned_query:
        return {
            "movies": [],
            "matched_genres": []
        }

    title_mask = movies_df["title"].str.contains(
        cleaned_query,
        case=False,
        na=False,
        regex=False
    )

    genre_columns = get_genre_columns(movies_df)
    normalized_query = normalize_genre_name(cleaned_query)
    matched_genres = [
        genre
        for genre in genre_columns
        if normalize_genre_name(genre) == normalized_query
    ]

    if matched_genres:
        genre_mask = movies_df[matched_genres].eq(1).any(axis=1)
        matching_movies = movies_df[title_mask | genre_mask].copy()
        matching_movies["_title_match"] = title_mask[title_mask | genre_mask]
        sorted_movies = matching_movies.sort_values(
            by=["_title_match", "title"],
            ascending=[False, True]
        ).drop(columns=["_title_match"])
    else:
        sorted_movies = movies_df[title_mask].sort_values(by="title")

    return {
        "movies": format_movie_list(sorted_movies),
        "matched_genres": matched_genres
    }


def find_movie_by_title(movies_df, movie_title):
    cleaned_title = movie_title.strip().lower()

    matching_movies = movies_df[
        movies_df["title"].str.strip().str.lower() == cleaned_title
    ]

    if matching_movies.empty:
        return None

    return matching_movies.iloc[0]


def get_movie_recommendations(movies_df, movie_similarity_df, movie_title, top_n=5):
    selected_movie = find_movie_by_title(movies_df, movie_title)

    if selected_movie is None:
        return None

    selected_movie_id = int(selected_movie["movie_id"])
    selected_movie_title = str(selected_movie["title"])

    if selected_movie_id not in movie_similarity_df.columns:
        raise KeyError(
            f"Movie ID {selected_movie_id} is missing from the similarity matrix."
        )

    similarity_scores = movie_similarity_df[selected_movie_id]
    similarity_scores = similarity_scores.drop(selected_movie_id)
    top_scores = similarity_scores.sort_values(ascending=False).head(top_n)

    recommended_movies = movies_df[
        movies_df["movie_id"].isin(top_scores.index)
    ][["movie_id", "title"]].copy()

    recommended_movies["similarity_score"] = recommended_movies["movie_id"].map(
        top_scores
    )
    recommended_movies = recommended_movies.sort_values(
        by="similarity_score",
        ascending=False
    )

    recommendations = []

    for _, row in recommended_movies.iterrows():
        recommendations.append({
            "movie_id": int(row["movie_id"]),
            "title": str(row["title"]),
            "similarity_score": round(float(row["similarity_score"]), 4)
        })

    return {
        "selected_movie": {
            "movie_id": selected_movie_id,
            "title": selected_movie_title
        },
        "recommendations": recommendations
    }
