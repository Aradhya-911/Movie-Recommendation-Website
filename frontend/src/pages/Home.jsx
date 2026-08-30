import { useState, useEffect, useRef } from "react";
import MovieCard from "../components/moviecard";
import "../css/home.css";
import { getMovieList, getRecommendations } from "../services/api";

const QUICK_PICKS = [
  "The Dark Knight",
  "Inception",
  "Avatar",
  "Interstellar",
  "The Avengers",
  "Titanic",
];

function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentMovie, setCurrentMovie] = useState("");
  const [movies, setMovies] = useState([]);
  const [allMovieTitles, setAllMovieTitles] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  // Load all movie titles from Flask backend for autocomplete
  useEffect(() => {
    const loadTitles = async () => {
      try {
        const titles = await getMovieList();
        setAllMovieTitles(titles || []);
      } catch (error) {
        console.error("Could not fetch movie titles:", error);
      }
    };
    loadTitles();
  }, []);

  // Filter dropdown suggestions as user types
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      return;
    }
    const q = searchQuery.toLowerCase();
    const filtered = allMovieTitles
      .filter((m) => m.toLowerCase().includes(q))
      .slice(0, 8);
    setSuggestions(filtered);
  }, [searchQuery, allMovieTitles]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Execute recommendation
  const handleSearch = async (targetTitle) => {
    const query = (typeof targetTitle === "string" ? targetTitle : searchQuery).trim();
    if (!query) return;

    setLoading(true);
    setShowDropdown(false);
    setErr(null);
    setHasSearched(true);
    setCurrentMovie(query);

    try {
      const recs = await getRecommendations(query);
      if (!recs || recs.length === 0) {
        setErr(`No recommendations found for "${query}". Please check the spelling or try another movie.`);
        setMovies([]);
      } else {
        setMovies(recs);
      }
    } catch (error) {
      console.error(error);
      setErr(error.message || "Failed to connect to recommendation server. Make sure the Flask backend is running.");
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmitForm = (e) => {
    e.preventDefault();
    handleSearch(searchQuery);
  };

  const handleSelectMovie = (movieName) => {
    setSearchQuery(movieName);
    setShowDropdown(false);
    handleSearch(movieName);
  };

  return (
    <div className="home">
      {/* Recommender Hero Header */}
      <div className="hero-section">
        <h1 className="hero-title">
          Movie <span>Recommender</span>
        </h1>
        <p className="hero-subtitle">
          Select or search any movie to get the <strong>Top 10 similar movies</strong> powered by Content-Based NLP Filtering.
        </p>
      </div>

      {/* Search Input with Dropdown Autocomplete */}
      <div className="search-container" ref={dropdownRef}>
        <form className="search-form" onSubmit={onSubmitForm}>
          <input
            type="text"
            className="search-input"
            placeholder="Type or select a movie (e.g. Inception)..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
          />
          <button type="submit" className="search-button" disabled={loading}>
            {loading ? "Searching..." : "Recommend"}
          </button>
        </form>

        {showDropdown && suggestions.length > 0 && (
          <ul className="dropdown-menu">
            {suggestions.map((item, idx) => (
              <li
                key={idx}
                className="dropdown-item"
                onClick={() => handleSelectMovie(item)}
              >
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Quick-Pick Suggestions */}
      <div className="quick-picks">
        <span className="quick-picks-label">Quick try:</span>
        {QUICK_PICKS.map((m) => (
          <button
            key={m}
            type="button"
            className="quick-pill"
            onClick={() => handleSelectMovie(m)}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Error Alert */}
      {err && <div className="error-banner">{err}</div>}

      {/* Loading Spinner / Text */}
      {loading && (
        <div className="Loading">Finding the top 10 best matches for you...</div>
      )}

      {/* Results Section */}
      {!loading && hasSearched && movies.length > 0 && (
        <>
          <h2 className="section-title">
            Top 10 Recommendations for "{currentMovie}"
          </h2>
          <div className="movies-grid">
            {movies.map((movie, index) => (
              <MovieCard movie={movie} key={movie.id || `${movie.title}-${index}`} />
            ))}
          </div>
        </>
      )}

      {/* Initial Clean State Before Searching */}
      {!loading && !hasSearched && (
        <div className="empty-hero-card">
          <div className="feature-badges">
            <span className="badge">5,000+ Movies Dataset</span>
            <span className="badge">NLP Stemming</span>
            <span className="badge">CountVectorizer</span>
            <span className="badge">Cosine Similarity</span>
            <span className="badge">Pickle Caching</span>
          </div>
          <p>
            Choose a movie above or click any of the quick-try chips to see instant recommendations.
          </p>
        </div>
      )}
    </div>
  );
}

export default Home;
