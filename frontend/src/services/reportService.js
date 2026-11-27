
export const API_URL = import.meta.env.VITE_API_URL;

// Create a report
export async function createReport(formData) {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/reports`, {
    method: "POST",
    body: formData,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to create report.");
  }

  return result;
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

  const response = await fetch(
    `${API_URL}/api/reports?${params.toString()}`,
    { signal }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to retrieve reports.");
  }

  return result;
}
