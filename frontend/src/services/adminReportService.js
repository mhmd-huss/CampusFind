
import { API_URL } from "./reportService.js";

// Retrieve reports for the administrator
export async function getAdminReports({
  search = "",
  status = "All",
  type = "All",
  page = 1,
  limit = 10,
  signal,
} = {}) {

  const params = new URLSearchParams();

  if (search.trim()) {
    params.append("search", search.trim());
  }

  if (status !== "All") {
    params.append("status", status);
  }

  if (type !== "All") {
    params.append("type", type);
  }

  params.append("page", page);
  params.append("limit", limit);

  const response = await fetch(
    `${API_URL}/api/admin/reports?${params.toString()}`,
    { signal }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Could not retrieve reports."
    );
  }

  return result;
}


// Approve a report
export async function approveReport(reportId) {

  const response = await fetch(
    `${API_URL}/api/admin/reports/${reportId}/approve`,
    {
      method: "PATCH",
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Could not approve report."
    );
  }

  return result;
}


// Reject a report
export async function rejectReport(reportId) {

  const response = await fetch(
    `${API_URL}/api/admin/reports/${reportId}/reject`,
    {
      method: "PATCH",
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Could not reject report."
    );
  }

  return result;
}
