import os
import pickle
import requests
import pandas as pd
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

frontend_folder = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "build"))
app = Flask(__name__, static_folder=frontend_folder, static_url_path="")
CORS(app)

# TMDB API key - defaults to user's provided key, or can be overridden by env variable
TMDB_API_KEY = os.environ.get("TMDB_API_KEY", "69aa1216602b0a517db84cc4ba2bba66")

# load the pickled movie data and similarity matrix on startup
model_dir = os.path.join(os.path.dirname(__file__), "model")
movies_dict = pickle.load(open(os.path.join(model_dir, "movie_dict.pkl"), "rb"))
movies_df = pd.DataFrame(movies_dict)
similarity = pickle.load(open(os.path.join(model_dir, "similarity.pkl"), "rb"))


def fetch_poster_details(movie_id):
    """
    Fetch poster path, release date, and rating from TMDB API.
    Tries HTTP if HTTPS encounters connection resets.
    """
    urls = [
        f"http://api.themoviedb.org/3/movie/{movie_id}?api_key={TMDB_API_KEY}&language=en-US",
        f"https://api.themoviedb.org/3/movie/{movie_id}?api_key={TMDB_API_KEY}&language=en-US",
    ]
    for url in urls:
        try:
            resp = requests.get(url, timeout=3)
            if resp.status_code == 200:
                data = resp.json()
                poster_path = data.get("poster_path")
                full_poster = (
                    f"https://image.tmdb.org/t/p/w500{poster_path}"
                    if poster_path
                    else None
                )
                return {
                    "poster_url": full_poster,
                    "poster_path": poster_path,
                    "release_date": data.get("release_date", ""),
                    "vote_average": round(data.get("vote_average", 0), 1),
                }
        except Exception:
            continue

    return {
        "poster_url": "https://via.placeholder.com/500x750?text=No+Poster",
        "poster_path": None,
        "release_date": "",
        "vote_average": 0,
    }


def get_recommendations(movie_title, top_n=10):
    """
    find the top N most similar movies using precomputed cosine similarity.
    returns a list of dicts with title, poster_url, release_date, and rating.
    """
    try:
        idx = movies_df[movies_df["title"] == movie_title].index[0]
    except IndexError:
        return []

    # sort by similarity score (descending), skip the movie itself at index 0
    distances = sorted(
        list(enumerate(similarity[idx])), reverse=True, key=lambda x: x[1]
    )

    results = []
    for i in distances[1 : top_n + 1]:
        movie_id = int(movies_df.iloc[i[0]].movie_id)
        title = movies_df.iloc[i[0]].title
        details = fetch_poster_details(movie_id)
        results.append({
            "id": movie_id,
            "title": title,
            "poster_url": details["poster_url"],
            "poster_path": details["poster_path"],
            "release": details["release_date"][:4] if details["release_date"] else "",
            "release_date": details["release_date"],
            "vote_average": details["vote_average"],
        })

    return results


@app.route("/api/movies", methods=["GET"])
def get_movies():
    """return full list of movie titles for the search dropdown"""
    movie_list = movies_df["title"].tolist()
    return jsonify({"movies": movie_list})


@app.route("/api/recommend", methods=["POST"])
def recommend():
    """accept a movie title, return top 10 similar movies with posters"""
    data = request.get_json()
    movie_title = data.get("movie", "")

    if not movie_title:
        return jsonify({"error": "No movie title provided"}), 400

    recommendations = get_recommendations(movie_title, top_n=10)

    if not recommendations:
        return jsonify({"error": f"Movie '{movie_title}' not found in database"}), 404

    return jsonify({"recommendations": recommendations})


# Serve React Frontend build
@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_frontend(path):
    if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    index_file = os.path.join(app.static_folder, "index.html")
    if os.path.exists(index_file):
        return send_from_directory(app.static_folder, "index.html")
    return "Frontend build not found. Run 'npm run build' in frontend folder.", 404


if __name__ == "__main__":
    print(f"Loaded {len(movies_df)} movies into memory")
    print(f"Similarity matrix shape: {similarity.shape}")
    print(f"TMDB API Key configured: {TMDB_API_KEY[:6]}...{TMDB_API_KEY[-4:]}")
    print(f"Serving website at: http://localhost:5000")
    app.run(debug=True, port=5000)
