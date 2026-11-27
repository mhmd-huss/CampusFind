
import { API_URL, apiFetch } from "./api.js";

// Retrieve reports for the administrator
export async function getAdminReports({
  search = "",
  status = "All",
  type = "All",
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

  if (status !== "All") {
    params.append("status", status);
  }

  if (type !== "All") {
    params.append("type", type);
  }

  params.append("page", page);
  params.append("limit", limit);

  return apiFetch(`/admin/reports?${params.toString()}`, {
    signal,
  });
}

// Approve a report
export async function approveReport(reportId) {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  return apiFetch(`/admin/reports/${reportId}/approve`, {
    method: "PATCH",
  });
}

// Reject a report
export async function rejectReport(reportId) {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  return apiFetch(`/admin/reports/${reportId}/reject`, {
    method: "PATCH",
  });
}
