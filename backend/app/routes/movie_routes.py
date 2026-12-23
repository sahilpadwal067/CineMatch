from flask import Blueprint, current_app, jsonify, request

from app.services.recommendation_service import (
    get_all_movies,
    get_movie_recommendations,
    search_movies_by_title_or_genre
)

movie_bp = Blueprint("movies", __name__, url_prefix="/api")


def get_model_state():
    model_data = current_app.config.get("MODEL_DATA")
    model_error = current_app.config.get("MODEL_ERROR")
    return model_data, model_error


def model_unavailable_response(model_error):
    message = model_error or "Recommendation model is not loaded."

    return jsonify({
        "success": False,
        "error": message
    }), 503


def validate_top_n(top_n_value):
    if isinstance(top_n_value, bool) or not isinstance(top_n_value, int):
        return False

    if top_n_value < 1:
        return False

    return True


@movie_bp.route("/health", methods=["GET"])
def health_check():
    model_data, model_error = get_model_state()

    if model_data is None:
        return jsonify({
            "success": False,
            "status": "error",
            "model_loaded": False,
            "error": model_error or "Recommendation model is not loaded."
        }), 503

    total_movies = len(model_data["movies"])

    return jsonify({
        "success": True,
        "status": "ok",
        "model_loaded": True,
        "total_movies": total_movies
    }), 200


@movie_bp.route("/movies", methods=["GET"])
def list_movies():
    model_data, model_error = get_model_state()

    if model_data is None:
        return model_unavailable_response(model_error)

    movies = get_all_movies(model_data["movies"])

    return jsonify({
        "success": True,
        "count": len(movies),
        "movies": movies
    }), 200


@movie_bp.route("/movies/search", methods=["GET"])
def search_movies():
    model_data, model_error = get_model_state()

    if model_data is None:
        return model_unavailable_response(model_error)

    query = request.args.get("q", "").strip()

    if not query:
        return jsonify({
            "success": False,
            "error": "Query parameter 'q' is required."
        }), 400

    search_result = search_movies_by_title_or_genre(model_data["movies"], query)
    matching_movies = search_result["movies"]

    return jsonify({
        "success": True,
        "query": query,
        "matched_genres": search_result["matched_genres"],
        "count": len(matching_movies),
        "movies": matching_movies
    }), 200


@movie_bp.route("/recommend", methods=["POST"])
def recommend():
    model_data, model_error = get_model_state()

    if model_data is None:
        return model_unavailable_response(model_error)

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "error": "Request body must be valid JSON."
        }), 400

    movie_title = data.get("movie_title")

    if not isinstance(movie_title, str) or not movie_title.strip():
        return jsonify({
            "success": False,
            "error": "'movie_title' must be a non-empty string."
        }), 400

    default_top_n = current_app.config["DEFAULT_TOP_N"]
    top_n = data.get("top_n", default_top_n)

    if not validate_top_n(top_n):
        return jsonify({
            "success": False,
            "error": "'top_n' must be a positive integer."
        }), 400

    try:
        result = get_movie_recommendations(
            model_data["movies"],
            model_data["movie_similarity"],
            movie_title,
            top_n
        )
    except KeyError as error:
        return jsonify({
            "success": False,
            "error": str(error)
        }), 404

    if result is None:
        return jsonify({
            "success": False,
            "error": f"Movie '{movie_title.strip()}' was not found."
        }), 404

    return jsonify({
        "success": True,
        "selected_movie": result["selected_movie"],
        "count": len(result["recommendations"]),
        "recommendations": result["recommendations"]
    }), 200
