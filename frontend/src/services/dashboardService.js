
import { API_URL, apiFetch } from "./api.js";

// Get student dashboard information
export async function getStudentDashboard({ signal } = {}) {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  return apiFetch("/dashboard/student", {
    signal,
  });
}

// Get administrator dashboard information
export async function getAdminDashboard({ signal } = {}) {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  return apiFetch("/dashboard/admin", {
    signal,
  });
}
