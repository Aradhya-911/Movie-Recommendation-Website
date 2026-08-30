const API_KEY = "69aa1216602b0a517db84cc4ba2bba66";
const BASE_URL = "https://api.themoviedb.org/3";

// Fetch popular movies from TMDB (for home feed before search)
export const getpopmovies = async () => {
  try {
    const res = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}`);
    const data = await res.json();
    return (data.results || []).map((m) => ({
      id: m.id,
      title: m.title,
      poster_path: m.poster_path,
      poster_url: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : null,
      release: m.release_date ? m.release_date.substring(0, 4) : "",
      vote_average: m.vote_average ? Math.round(m.vote_average * 10) / 10 : 0,
    }));
  } catch (err) {
    console.error("TMDB Popular movies fetch error:", err);
    return [];
  }
};

// Fetch all 4,800+ movie titles from Flask backend for dropdown autocomplete
export const getMovieList = async () => {
  try {
    const res = await fetch("/api/movies");
    const data = await res.json();
    return data.movies || [];
  } catch (err) {
    console.error("Flask movie list fetch error:", err);
    return [];
  }
};

// Fetch top 10 content-based movie recommendations from Flask backend
export const getRecommendations = async (movieTitle) => {
  const res = await fetch("/api/recommend", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ movie: movieTitle }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to fetch recommendations");
  }

  const data = await res.json();
  return data.recommendations || [];
};
