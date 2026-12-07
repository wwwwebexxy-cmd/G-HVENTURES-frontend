const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/$/, "");

export async function fetchSites(signal) {
  const response = await fetch(`${API_BASE}/sites/`, {
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Site content returned ${response.status}`);
  }

  return response.json();
}
