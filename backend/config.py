import os
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
MODEL_PATH = Path(
    os.environ.get(
        "MODEL_PATH",
        PROJECT_ROOT / "model" / "movie_recommender.pkl"
    )
)

DEFAULT_FRONTEND_ORIGINS = ["http://localhost:5173"]


def parse_frontend_origins(raw_origins):
    if not raw_origins:
        return DEFAULT_FRONTEND_ORIGINS

    origins = [
        origin.strip().rstrip("/")
        for origin in raw_origins.split(",")
        if origin.strip()
    ]

    return origins or DEFAULT_FRONTEND_ORIGINS


FRONTEND_ORIGINS = parse_frontend_origins(
    os.environ.get("FRONTEND_ORIGIN") or os.environ.get("FRONTEND_ORIGINS")
)
DEFAULT_TOP_N = 5
