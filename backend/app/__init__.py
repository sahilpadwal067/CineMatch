from flask import Flask, jsonify
from flask_cors import CORS

from app.routes.movie_routes import movie_bp
from app.services.recommendation_service import load_model


def load_recommendation_model(app):
    try:
        app.config["MODEL_DATA"] = load_model(app.config["MODEL_PATH"])
        app.config["MODEL_ERROR"] = None
    except Exception as error:
        app.config["MODEL_DATA"] = None
        app.config["MODEL_ERROR"] = str(error)


def register_error_handlers(app):
    @app.errorhandler(404)
    def handle_not_found(error):
        return jsonify({
            "success": False,
            "error": "Endpoint not found."
        }), 404

    @app.errorhandler(405)
    def handle_method_not_allowed(error):
        return jsonify({
            "success": False,
            "error": "HTTP method not allowed for this endpoint."
        }), 405


def create_app():
    app = Flask(__name__)
    app.config.from_object("config")

    CORS(
        app,
        resources={r"/api/*": {"origins": app.config["FRONTEND_ORIGINS"]}}
    )

    load_recommendation_model(app)
    app.register_blueprint(movie_bp)
    register_error_handlers(app)

    return app
