
import { API_URL } from "./reportService.js";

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

  const response = await fetch(
    `${API_URL}/api/matches?${params.toString()}`,
    { signal }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to retrieve matches."
    );
  }

  return result;
}
