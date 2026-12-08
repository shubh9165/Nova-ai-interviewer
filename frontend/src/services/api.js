
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export async function request(path, { token, ...options } = {}) {
  // Ensure exactly one slash between base URL and endpoint
  const endpoint = `/${path.replace(/^\/+/, "")}`;

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      body.detail || "Something went wrong. Please try again."
    );
  }

  return body;
}
