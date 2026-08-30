import "./App.css";
import Home from "./pages/Home";
import Favourites from "./pages/Favourite";
import { Routes, Route } from "react-router-dom";
import NavBar from "./components/navbar";

function App() {
  return (
    <div>
      <NavBar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/favourites" element={<Favourites />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
