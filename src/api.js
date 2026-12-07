const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/$/, "");
let csrfToken = "";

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

export async function refreshAdminCsrf() {
  const response = await fetch(`${API_BASE}/admin/auth/csrf/`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error("Could not start a secure dashboard session.");
  const data = await response.json();
  csrfToken = data.csrfToken;
  return csrfToken;
}

export async function adminRequest(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const headers = { Accept: "application/json", ...(options.headers || {}) };
  let body = options.body;

  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    if (!csrfToken) await refreshAdminCsrf();
    headers["X-CSRFToken"] = csrfToken;
    if (body && !(body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(body);
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    method,
    headers,
    body,
    credentials: "include",
  });
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const detail = typeof data?.detail === "string"
      ? data.detail
      : data && typeof data === "object"
        ? Object.entries(data).map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(" ") : value}`).join(" · ")
        : `Request failed (${response.status}).`;
    throw new Error(detail || `Request failed (${response.status}).`);
  }
  return data;
}
