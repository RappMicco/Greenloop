const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  // SPECIAL CASE: silently handle auth check
  if (!response.ok) {
    if (response.status === 401 && path === "/auth/me") {
      return { user: null }; // no error thrown
    }

    const firstValidationError = data?.errors?.[0]?.message;

    // Only log real unexpected errors
    console.error("API ERROR:", path, response.status, data);

    throw new Error(
      data?.error ||
      firstValidationError ||
      data?.message ||
      "Request failed"
    );
  }

  return data;
}