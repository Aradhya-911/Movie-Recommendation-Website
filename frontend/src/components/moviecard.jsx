import { useState, useEffect } from "react";
import "../css/moviecard.css";

function MovieCard({ movie }) {
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    try {
      const favs = JSON.parse(localStorage.getItem("fav_movies") || "[]");
      setIsFav(favs.some((m) => (m.id && m.id === movie.id) || m.title === movie.title));
    } catch {
      setIsFav(false);
    }
  }, [movie]);

  const toggleFav = (e) => {
    e.stopPropagation();
    try {
      let favs = JSON.parse(localStorage.getItem("fav_movies") || "[]");
      const exists = favs.some((m) => (m.id && m.id === movie.id) || m.title === movie.title);
      if (exists) {
        favs = favs.filter((m) => !((m.id && m.id === movie.id) || m.title === movie.title));
        setIsFav(false);
      } else {
        favs.push(movie);
        setIsFav(true);
      }
      localStorage.setItem("fav_movies", JSON.stringify(favs));
    } catch (err) {
      console.error(err);
    }
  };

  const posterSrc =
    movie.poster_url ||
    (movie.poster_path
      ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
      : "https://via.placeholder.com/500x750/1a1a1a/e50914?text=No+Poster");

  return (
    <div className="movie-card">
      <div className="movie-poster">
        <img
          src={posterSrc}
          alt={movie.title}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://via.placeholder.com/500x750/1a1a1a/e50914?text=No+Poster";
          }}
        />
        <div className="movie-overlay">
          <button
            className={`favorite-btn ${isFav ? "active" : ""}`}
            onClick={toggleFav}
            title={isFav ? "Remove from favorites" : "Add to favorites"}
          >
            ♥
          </button>
        </div>
      </div>
      <div className="movie-info">
        <h3>{movie.title}</h3>
        <p>{movie.release || movie.release_date || ""}</p>
        {movie.vote_average ? (
          <span className="user-rating">★ {movie.vote_average}</span>
        ) : null}
      </div>
    </div>
  );
}

export default MovieCard;
