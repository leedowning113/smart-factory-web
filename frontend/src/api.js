const API_BASE_URL = "http://127.0.0.1:8000";

async function request(path, options) {
  const response = await fetch(`${API_BASE_URL}${path}`, options);

  if (!response.ok) {
    throw new Error("API request failed");
  }

  return response.json();
}

export function fetchFactories() {
  return request("/factories");
}

export function fetchFactory(id) {
  return request(`/factory/${id}`);
}

export function updateFactory(id, payload) {
  return request(`/factory/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export function fetchDashboard() {
  return request("/dashboard");
}

export function fetchNotices() {
  return request("/notices");
}

export function fetchNotice(id) {
  return request(`/notice/${id}`);
}

export function createNotice(payload) {
  return request("/notices", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}
