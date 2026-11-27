
import { API_URL } from "./reportService.js";

// Get student dashboard information
export async function getStudentDashboard({ signal } = {}) {
  const response = await fetch(
    `${API_URL}/api/dashboard/student`,
    { signal }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Could not load student dashboard."
    );
  }

  return result;
}


// Get administrator dashboard information
export async function getAdminDashboard({ signal } = {}) {
  const response = await fetch(
    `${API_URL}/api/dashboard/admin`,
    { signal }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Could not load admin dashboard."
    );
  }

  return result;
}
