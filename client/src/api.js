const base =
  typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL
    ? String(import.meta.env.VITE_API_URL).replace(/\/$/, "")
    : "";

function buildUrl(path, params) {
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;
  if (!params || Object.keys(params).length === 0) return url;
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    search.set(k, String(v));
  }
  const q = search.toString();
  return q ? `${url}?${q}` : url;
}

export async function fetchTeaHouses(params) {
  const res = await fetch(buildUrl("/api/tea-houses", params));
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function fetchTeaHouse(id) {
  const res = await fetch(buildUrl(`/api/tea-houses/${id}`));
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function createTeaHouse(body) {
  const res = await fetch(buildUrl("/api/tea-houses"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || (await res.text()));
  }
  return res.json();
}

export async function patchTeaHouse(id, body) {
  const res = await fetch(buildUrl(`/api/tea-houses/${id}`), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || (await res.text()));
  }
  return res.json();
}

export async function deleteTeaHouse(id) {
  const res = await fetch(buildUrl(`/api/tea-houses/${id}`), {
    method: "DELETE",
  });
  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || (await res.text()));
  }
}
