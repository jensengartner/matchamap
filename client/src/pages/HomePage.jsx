import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchTeaHouses } from "../api.js";
import { useDebouncedValue } from "../hooks/useDebouncedValue.js";

function TagList({ items, className }) {
  if (!items?.length) return null;
  return (
    <div className={`tag-list ${className || ""}`}>
      {items.map((t) => (
        <span key={t} className="tag">
          {t}
        </span>
      ))}
    </div>
  );
}

export function HomePage() {
  const [city, setCity] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [vibe, setVibe] = useState("");
  const [q, setQ] = useState("");
  const debouncedCity = useDebouncedValue(city, 350);
  const debouncedSpecialty = useDebouncedValue(specialty, 350);
  const debouncedVibe = useDebouncedValue(vibe, 350);
  const debouncedQ = useDebouncedValue(q, 350);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const queryParams = useMemo(
    () => ({
      city: debouncedCity.trim() || undefined,
      specialty: debouncedSpecialty.trim() || undefined,
      vibe: debouncedVibe.trim() || undefined,
      q: debouncedQ.trim() || undefined,
      includeClosed: "false",
    }),
    [debouncedCity, debouncedSpecialty, debouncedVibe, debouncedQ]
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchTeaHouses(queryParams)
      .then((data) => {
        if (!cancelled) setItems(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message || "Failed to load");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [queryParams]);

  return (
    <div className="page">
      <div className="page-head">
        <h1>Tea houses & boba spots</h1>
        <p className="muted">
          Search by city, tea style, or vibe. Data updates as you type. See spots on
          the <Link to="/map">map</Link> when they have coordinates.
        </p>
      </div>

      <div className="filters">
        <label className="field">
          <span>Search name</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Shop name…"
            autoComplete="off"
          />
        </label>
        <label className="field">
          <span>City</span>
          <input
            type="search"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Portland"
            autoComplete="off"
          />
        </label>
        <label className="field">
          <span>Tea specialty</span>
          <input
            type="search"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder="gongfu, matcha, boba…"
            autoComplete="off"
          />
        </label>
        <label className="field">
          <span>Vibe</span>
          <input
            type="search"
            value={vibe}
            onChange={(e) => setVibe(e.target.value)}
            placeholder="cozy, study…"
            autoComplete="off"
          />
        </label>
      </div>

      {loading && <p className="muted">Loading…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && items.length === 0 && (
        <p className="muted">No places match. Try different filters or add one on Discover.</p>
      )}

      <div className="card-grid">
        {items.map((place) => (
          <article key={place._id} className="card">
            {place.coverImageUrl ? (
              <div className="card-image-wrap">
                <img
                  src={place.coverImageUrl}
                  alt=""
                  className="card-image"
                  loading="lazy"
                />
              </div>
            ) : null}
            <div className="card-top">
              <h2>{place.name}</h2>
              {place.isHiddenGem && <span className="badge gem">Hidden gem</span>}
              {place.isClosed && <span className="badge closed">Closed</span>}
            </div>
            <p className="card-meta">
              {[place.location?.city, place.location?.address]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <div className="card-rating">
              Rating: <strong>{place.rating ?? 0}</strong> / 5
            </div>
            <TagList items={place.specialty} />
            <TagList items={place.vibe} className="vibe-tags" />
          </article>
        ))}
      </div>
    </div>
  );
}
