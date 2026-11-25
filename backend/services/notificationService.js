import pool from "../config/database.js";

export async function createNotification(userId, title, message, link = null) {
  try {
    await pool.query(
      "INSERT INTO notifications (user_id, title, message, link) VALUES (?, ?, ?, ?)",
      [userId, title, message, link],
    );
  } catch (error) {
    // A failed notification should never break the action that triggered it
    // (for example, approving a claim), so we only log it.
    console.error("CreateNotification error:", error.message);
  }
}
