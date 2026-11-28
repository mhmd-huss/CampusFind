import pool from "../config/database.js";

export async function listNotifications(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT id, title, message, link, is_read, created_at
       FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT 20`,
      [req.user.id],
    );

    const [unreadRows] = await pool.query(
      "SELECT COUNT(*) AS unread FROM notifications WHERE user_id = ? AND is_read = 0",
      [req.user.id],
    );

    res.json({
      notifications: rows.map((item) => ({
        id: item.id,
        title: item.title,
        message: item.message,
        link: item.link,
        isRead: Boolean(item.is_read),
        createdAt: item.created_at,
      })),
      unreadCount: unreadRows[0].unread,
    });
  } catch (error) {
    console.error("ListNotifications error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}

export async function markAsRead(req, res) {
  try {
    const [result] = await pool.query(
      "UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?",
      [Number(req.params.id), req.user.id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Notification not found." });
    }

    res.json({ id: Number(req.params.id), isRead: true });
  } catch (error) {
    console.error("MarkAsRead error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}

export async function markAllAsRead(req, res) {
  try {
    await pool.query(
      "UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0",
      [req.user.id],
    );

    res.json({ message: "All notifications marked as read." });
  } catch (error) {
    console.error("MarkAllAsRead error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}

export async function deleteNotification(req, res) {
  try {
    const [result] = await pool.query(
      "DELETE FROM notifications WHERE id = ? AND user_id = ?",
      [Number(req.params.id), req.user.id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Notification not found." });
    }

    res.json({ id: Number(req.params.id) });
  } catch (error) {
    console.error("DeleteNotification error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}

export async function clearNotifications(req, res) {
  try {
    await pool.query("DELETE FROM notifications WHERE user_id = ?", [
      req.user.id,
    ]);

    res.json({ message: "All notifications deleted." });
  } catch (error) {
    console.error("ClearNotifications error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}
