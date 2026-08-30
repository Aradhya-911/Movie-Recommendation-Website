import { useState, useEffect } from "react";
import MovieCard from "../components/moviecard";
import "../css/favourite.css";
import "../css/home.css";

function Favourites() {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("fav_movies") || "[]");
      setFavorites(stored);
    } catch {
      setFavorites([]);
    }
  }, []);

  return (
    <div className="favourites">
      {favorites.length === 0 ? (
        <div className="Txt">
          <h3>No Favorites added yet</h3>
          <p>Add your favourite movies from the Home page</p>
        </div>
      ) : (
        <div>
          <h2 className="section-title">Your Favorites</h2>
          <div className="movies-grid">
            {favorites.map((movie, index) => (
              <MovieCard movie={movie} key={movie.id || index} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Favourites;
