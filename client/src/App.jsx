import { NavLink, Route, Routes } from "react-router-dom";
import { AdminPage } from "./pages/AdminPage.jsx";
import { DiscoverPage } from "./pages/DiscoverPage.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { MapPage } from "./pages/MapPage.jsx";
import { NotFoundPage } from "./pages/NotFoundPage.jsx";

export default function App() {
  return (
    <div className="app">
      <header className="header">
        <NavLink to="/" className="logo" end>
          Matcha Map
        </NavLink>
        <nav className="nav">
          <NavLink to="/" className={({ isActive }) => (isActive ? "active" : "")} end>
            Gallery
          </NavLink>
          <NavLink
            to="/map"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Map
          </NavLink>
          <NavLink
            to="/discover"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Discover
          </NavLink>
          <NavLink
            to="/admin"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Dashboard
          </NavLink>
        </nav>
      </header>
      <main className="main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/discover" element={<DiscoverPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  );
}
