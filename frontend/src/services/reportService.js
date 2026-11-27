
import { API_URL, apiFetch } from "./api.js";

// Keep API_URL exported for existing components
export { API_URL };

// Create a report with an optional image
export async function createReport(formData) {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  return apiFetch("/reports", {
    method: "POST",
    body: formData,
  });
}

// Retrieve reports with search, filters and pagination
export async function getReports({
  search = "",
  type = "All",
  category = "All categories",
  page = 1,
  limit = 10,
  signal,
} = {}) {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  const params = new URLSearchParams();

  if (search.trim()) {
    params.append("search", search.trim());
  }

  if (type !== "All") {
    params.append("type", type);
  }

  if (category !== "All categories") {
    params.append("category", category);
  }

  params.append("page", page);
  params.append("limit", limit);

  return apiFetch(`/reports?${params.toString()}`, {
    signal,
  });
}
