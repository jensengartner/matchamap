import { useCallback, useEffect, useState } from "react";
import {
  deleteTeaHouse,
  fetchTeaHouses,
  patchTeaHouse,
} from "../api.js";

export function AdminPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [includeClosed, setIncludeClosed] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTeaHouses({
        includeClosed: includeClosed ? "true" : "false",
      });
      setItems(data);
    } catch (e) {
      setError(e.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [includeClosed]);

  useEffect(() => {
    load();
  }, [load]);

  function startEdit(row) {
    setEditingId(row._id);
    setDraft({
      name: row.name ?? "",
      city: row.location?.city ?? "",
      address: row.location?.address ?? "",
      lat:
        row.location?.coordinates?.lat != null
          ? String(row.location.coordinates.lat)
          : "",
      lng:
        row.location?.coordinates?.lng != null
          ? String(row.location.coordinates.lng)
          : "",
      coverImageUrl: row.coverImageUrl ?? "",
      specialty: (row.specialty || []).join(", "),
      vibe: (row.vibe || []).join(", "),
      rating: row.rating ?? 0,
      isHiddenGem: !!row.isHiddenGem,
      isClosed: !!row.isClosed,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft(null);
  }

  async function saveEdit(id) {
    if (!draft) return;
    const specialty = draft.specialty
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const vibe = draft.vibe
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const rating = Number(draft.rating);
    if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
      setError("Rating must be a number between 0 and 5.");
      return;
    }
    let coordinates;
    const latStr = draft.lat?.trim() ?? "";
    const lngStr = draft.lng?.trim() ?? "";
    if (latStr !== "" || lngStr !== "") {
      const lat = Number(latStr);
      const lng = Number(lngStr);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        setError("Latitude and longitude must be valid numbers (or leave both blank).");
        return;
      }
      if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        setError("Latitude must be −90–90 and longitude −180–180.");
        return;
      }
      coordinates = { lat, lng };
    }
    try {
      await patchTeaHouse(id, {
        name: draft.name,
        location: {
          city: draft.city,
          address: draft.address,
          ...(latStr === "" && lngStr === ""
            ? { coordinates: null }
            : coordinates
              ? { coordinates }
              : {}),
        },
        specialty,
        vibe,
        rating,
        isHiddenGem: draft.isHiddenGem,
        isClosed: draft.isClosed,
        coverImageUrl: draft.coverImageUrl?.trim() ?? "",
      });
      cancelEdit();
      await load();
    } catch (e) {
      setError(e.message || "Update failed");
    }
  }

  async function flagClosed(id) {
    try {
      await patchTeaHouse(id, { isClosed: true });
      await load();
    } catch (e) {
      setError(e.message || "Could not flag closed");
    }
  }

  async function removeRow(id) {
    if (!window.confirm("Delete this entry permanently?")) return;
    try {
      await deleteTeaHouse(id);
      await load();
    } catch (e) {
      setError(e.message || "Delete failed");
    }
  }

  return (
    <div className="page wide">
      <div className="page-head row">
        <div>
          <h1>Management dashboard</h1>
          <p className="muted">Edit details, flag closed, or remove duplicates.</p>
        </div>
        <label className="field checkbox inline">
          <input
            type="checkbox"
            checked={includeClosed}
            onChange={(e) => setIncludeClosed(e.target.checked)}
          />
          <span>Show closed</span>
        </label>
      </div>

      {loading && <p className="muted">Loading…</p>}
      {error && <p className="error">{error}</p>}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>City</th>
              <th>Specialty</th>
              <th>Vibe</th>
              <th>Rating</th>
              <th>Flags</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row._id}>
                {editingId === row._id && draft ? (
                  <>
                    <td className="edit-stack">
                      <input
                        value={draft.name}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, name: e.target.value }))
                        }
                        placeholder="Name"
                      />
                      <input
                        value={draft.coverImageUrl}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            coverImageUrl: e.target.value,
                          }))
                        }
                        placeholder="Photo URL"
                      />
                      <div className="field-row tight">
                        <input
                          value={draft.lat}
                          onChange={(e) =>
                            setDraft((d) => ({ ...d, lat: e.target.value }))
                          }
                          placeholder="Lat"
                          inputMode="decimal"
                        />
                        <input
                          value={draft.lng}
                          onChange={(e) =>
                            setDraft((d) => ({ ...d, lng: e.target.value }))
                          }
                          placeholder="Lng"
                          inputMode="decimal"
                        />
                      </div>
                    </td>
                    <td>
                      <input
                        value={draft.city}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, city: e.target.value }))
                        }
                      />
                    </td>
                    <td>
                      <input
                        value={draft.specialty}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, specialty: e.target.value }))
                        }
                      />
                    </td>
                    <td>
                      <input
                        value={draft.vibe}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, vibe: e.target.value }))
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        max={5}
                        step={0.5}
                        value={draft.rating}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, rating: e.target.value }))
                        }
                      />
                    </td>
                    <td>
                      <label className="checkbox tight">
                        <input
                          type="checkbox"
                          checked={draft.isHiddenGem}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              isHiddenGem: e.target.checked,
                            }))
                          }
                        />
                        gem
                      </label>
                      <label className="checkbox tight">
                        <input
                          type="checkbox"
                          checked={draft.isClosed}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              isClosed: e.target.checked,
                            }))
                          }
                        />
                        closed
                      </label>
                    </td>
                    <td className="actions">
                      <button
                        type="button"
                        className="btn small"
                        onClick={() => saveEdit(row._id)}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        className="btn small ghost"
                        onClick={cancelEdit}
                      >
                        Cancel
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td>
                      <div className="cell-name">{row.name}</div>
                      {row.coverImageUrl ? (
                        <div className="cell-thumb">
                          <img src={row.coverImageUrl} alt="" />
                        </div>
                      ) : null}
                      {row.location?.coordinates?.lat != null &&
                      row.location?.coordinates?.lng != null ? (
                        <div className="cell-coords muted">
                          {Number(row.location.coordinates.lat).toFixed(4)},{" "}
                          {Number(row.location.coordinates.lng).toFixed(4)}
                        </div>
                      ) : null}
                    </td>
                    <td>{row.location?.city}</td>
                    <td className="ellipsis">{(row.specialty || []).join(", ")}</td>
                    <td className="ellipsis">{(row.vibe || []).join(", ")}</td>
                    <td>{row.rating ?? 0}</td>
                    <td>
                      {row.isHiddenGem && <span className="badge gem sm">gem</span>}{" "}
                      {row.isClosed && <span className="badge closed sm">closed</span>}
                    </td>
                    <td className="actions">
                      <button
                        type="button"
                        className="btn small"
                        onClick={() => startEdit(row)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn small warn"
                        onClick={() => flagClosed(row._id)}
                        disabled={row.isClosed}
                      >
                        Flag closed
                      </button>
                      <button
                        type="button"
                        className="btn small danger"
                        onClick={() => removeRow(row._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!loading && items.length === 0 && (
        <p className="muted">No tea houses yet. Add one from Discover.</p>
      )}
    </div>
  );
}
