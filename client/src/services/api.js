const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  let response;
  const token = localStorage.getItem("token");
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });
  } catch {
    throw new Error("Cannot reach the booking service. Check that the backend is running.");
  }

  const payload = await response.json().catch(() => ({}));
  if (response.status === 401 && token) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("auth:session-expired"));
    throw new Error("Your session expired. Please sign in again.");
  }
  if (!response.ok) throw new Error(payload.message || "Something went wrong");
  return payload;
}

export const movieApi = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, value]) => value)
    ).toString();
    return request(`/movies${query ? `?${query}` : ""}`);
  }
};

export const authApi = {
  register: (details) => request("/auth/register", {
    method: "POST",
    body: JSON.stringify(details)
  }),
  login: (credentials) => request("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials)
  })
};

export const bookingApi = {
  getMine: () => request("/bookings/me"),
  create: (booking) => request("/bookings", {
    method: "POST",
    body: JSON.stringify(booking)
  })
};
