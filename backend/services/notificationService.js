import pool from "../config/database.js";

export async function createNotification(userId, title, message, link = null) {
  try {
    // Respect the user's notification preferences. Match alerts link to
    // /matches and claim updates link to /claims. Any other link is always sent.
    // The column name comes from this fixed list, never from user input.
    const preferenceColumn =
      link === "/matches"
        ? "notify_matches"
        : link === "/claims"
          ? "notify_claims"
          : null;

    if (preferenceColumn) {
      const [rows] = await pool.query(
        `SELECT ${preferenceColumn} AS enabled FROM users WHERE id = ?`,
        [userId],
      );

      if (rows[0] && !rows[0].enabled) return;
    }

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
