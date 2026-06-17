import L from "leaflet";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import { fetchTeaHouses } from "../api.js";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

function FitMap({ points }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    if (points.length === 1) {
      map.setView(points[0], 13);
      return;
    }
    const b = L.latLngBounds(points);
    map.fitBounds(b, { padding: [48, 48], maxZoom: 14 });
  }, [map, points]);
  return null;
}

function hasCoords(place) {
  const c = place.location?.coordinates;
  return (
    c &&
    typeof c.lat === "number" &&
    typeof c.lng === "number" &&
    !Number.isNaN(c.lat) &&
    !Number.isNaN(c.lng)
  );
}

export function MapPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchTeaHouses({ includeClosed: "false" })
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
  }, []);

  const mapped = useMemo(() => items.filter(hasCoords), [items]);
  const points = useMemo(
    () =>
      mapped.map((p) => [
        p.location.coordinates.lat,
        p.location.coordinates.lng,
      ]),
    [mapped]
  );

  const defaultCenter = [20, 0];
  const defaultZoom = 2;

  return (
    <div className="page map-page">
      <div className="page-head">
        <h1>Map</h1>
        <p className="muted">
          Open spots with latitude & longitude appear as pins. Use{" "}
          <Link to="/discover">Discover</Link> or the dashboard to add coordinates.
        </p>
      </div>

      {loading && <p className="muted">Loading…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && mapped.length === 0 && (
        <p className="muted">
          No pinned places yet. Add lat/lng when you submit a spot, or edit a row in
          the dashboard.
        </p>
      )}

      <div className="map-frame">
        <MapContainer
          center={defaultCenter}
          zoom={defaultZoom}
          className="map-container"
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {points.length > 0 && <FitMap points={points} />}
          {mapped.map((place) => (
            <Marker
              key={place._id}
              position={[
                place.location.coordinates.lat,
                place.location.coordinates.lng,
              ]}
            >
              <Popup>
                <strong>{place.name}</strong>
                <br />
                {[place.location?.city, place.location?.address]
                  .filter(Boolean)
                  .join(" · ")}
                <br />
                <Link to="/">Back to gallery</Link>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {!loading && items.length > mapped.length && (
        <p className="muted map-footnote">
          {items.length - mapped.length} open place(s) are not on the map yet (add
          latitude and longitude).
        </p>
      )}
    </div>
  );
}
