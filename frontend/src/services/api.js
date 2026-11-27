export const API_URL = import.meta.env.VITE_API_URL;

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      // File uploads (FormData) set their own content type, so skip it for those.
      ...(!(options.body instanceof FormData) && {
        "Content-Type": "application/json",
      }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  // An expired or invalid token: clear it and send the user to the login page.
  // Auth requests are skipped because they handle their own errors
  // (a wrong password also returns 401).
  if (response.status === 401 && !path.startsWith("/auth/")) {
    localStorage.removeItem("token");
    window.location.assign("/login");
  }

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}
