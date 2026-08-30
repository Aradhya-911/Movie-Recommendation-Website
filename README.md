# CineMatch — Movie Recommendation System

A content-based movie recommendation web app that suggests the **top 10 most similar movies** based on content features like genres, keywords, cast, crew, and plot overview.

Built with **Flask** (REST API) + **React JS** (frontend), powered by **NLP text processing** and **cosine similarity**.

## How It Works

1. **Data Preprocessing**: Merged and cleaned the TMDB 5000 movie dataset
2. **Feature Engineering**: Combined overview, genres, keywords, top 3 cast, and director into unified text tags
3. **NLP Pipeline**: Applied stemming (PorterStemmer) and lowercasing to normalize text features
4. **Vectorization**: Used `CountVectorizer` (5000 features, English stop words removed) to create numerical vectors
5. **Similarity Computation**: Built a pairwise cosine similarity matrix across all 4800+ movies
6. **Caching**: Serialized the model with Pickle to eliminate redundant computation at runtime

## Project Structure

```
Movie-Recommendation-Website/
├── notebooks/
│   └── data_preprocessing.ipynb    # Full ML pipeline notebook
├── backend/
│   ├── app.py                      # Flask REST API
│   ├── requirements.txt            # Python dependencies
│   └── model/
│       ├── movie_dict.pkl          # Processed movie data
│       └── similarity.pkl          # Precomputed similarity matrix
├── frontend/
│   ├── package.json
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js                  # Main app component
│       ├── App.css                 # Styles
│       └── components/
│           ├── Header.js
│           ├── MovieSearch.js      # Searchable dropdown
│           └── MovieResults.js     # Poster results grid
├── data/
│   ├── tmdb_5000_movies.csv
│   └── tmdb_5000_credits.csv
└── README.md
```

## Setup & Run

### Launch the Website
```powershell
cd backend
python app.py
```
Open **`http://localhost:5000`** in your browser.

*(Flask serves both the ML recommendation engine and the React user interface together).*

### Development Mode (Optional - for live React code editing)
1. In Terminal 1 (Flask API):
   ```powershell
   cd backend
   python app.py
   ```
2. In Terminal 2 (React Dev Server):
   ```powershell
   cd frontend
   npm start
   ```
   Open `http://localhost:3000`




## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/movies` | Returns list of all movie titles |
| POST | `/api/recommend` | Returns top 10 similar movies with posters |

### Example Request

```bash
curl -X POST http://localhost:5000/api/recommend \
  -H "Content-Type: application/json" \
  -d '{"movie": "The Dark Knight"}'
```

## Tech Stack

- **Backend**: Python, Flask, scikit-learn, NLTK, Pandas
- **Frontend**: React JS, CSS3
- **ML**: CountVectorizer, Cosine Similarity, Porter Stemmer
- **API**: TMDB API (movie posters)
- **Data**: TMDB 5000 Movie Dataset (Kaggle)
