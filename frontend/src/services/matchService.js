import { API_URL, apiFetch } from "./api.js";

// Retrieve the current student's potential matches
export async function getMatches({
  page = 1,
  limit = 10,
  signal,
} = {}) {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  const params = new URLSearchParams();

  params.append("page", page);
  params.append("limit", limit);

  return apiFetch(`/matches?${params.toString()}`, {
    signal,
  });
}