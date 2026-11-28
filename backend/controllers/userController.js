import bcrypt from "bcryptjs";
import pool from "../config/database.js";

export async function updateProfile(req, res) {
  try {
    const { firstName, lastName, email, phone } = req.body;

    if (!firstName?.trim() || !lastName?.trim() || !email?.trim()) {
      return res
        .status(400)
        .json({ message: "First name, last name, and email are required." });
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return res
        .status(400)
        .json({ message: "Please enter a valid email address." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone?.trim() || null;

    // The email may be unchanged, so only other users' emails count as "taken".
    const [taken] = await pool.query(
      "SELECT id FROM users WHERE email = ? AND id != ?",
      [cleanEmail, req.user.id],
    );

    if (taken.length > 0) {
      return res
        .status(409)
        .json({ message: "This email is already used by another account." });
    }

    await pool.query(
      "UPDATE users SET first_name = ?, last_name = ?, email = ?, phone = ? WHERE id = ?",
      [firstName.trim(), lastName.trim(), cleanEmail, cleanPhone, req.user.id],
    );

    res.json({
      user: {
        id: req.user.id,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: cleanEmail,
        phone: cleanPhone,
        role: req.user.role,
      },
    });
  } catch (error) {
    console.error("UpdateProfile error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}

export async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Please fill in all password fields." });
    }

    if (newPassword.length < 8) {
      return res
        .status(400)
        .json({ message: "New password must be at least 8 characters." });
    }

    const [rows] = await pool.query(
      "SELECT password_hash FROM users WHERE id = ?",
      [req.user.id],
    );

    const isCorrect = await bcrypt.compare(
      currentPassword,
      rows[0].password_hash,
    );

    if (!isCorrect) {
      return res
        .status(400)
        .json({ message: "Current password is incorrect." });
    }

    const newHash = await bcrypt.hash(newPassword, 10);

    await pool.query("UPDATE users SET password_hash = ? WHERE id = ?", [
      newHash,
      req.user.id,
    ]);

    res.json({ message: "Password updated successfully." });
  } catch (error) {
    console.error("ChangePassword error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}

export async function listUsers(req, res) {
  try {
    const { search = "", status = "All", role = "All" } = req.query;

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
    const offset = (page - 1) * limit;

    // Build the WHERE part step by step, only for filters that were sent.
    const conditions = [];
    const values = [];

    if (search.trim()) {
      conditions.push(
        "(CONCAT(first_name, ' ', last_name) LIKE ? OR email LIKE ?)",
      );
      values.push(`%${search.trim()}%`, `%${search.trim()}%`);
    }

    if (status !== "All") {
      conditions.push("status = ?");
      values.push(status);
    }

    if (role !== "All") {
      conditions.push("role = ?");
      values.push(role);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM users ${where}`,
      values,
    );

    const [rows] = await pool.query(
      `SELECT id, first_name, last_name, email, role, status, created_at,
              (SELECT COUNT(*) FROM reports WHERE reports.user_id = users.id) AS reports_count
       FROM users
       ${where}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...values, limit, offset],
    );

    const total = countRows[0].total;

    res.json({
      users: rows.map((user) => ({
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.created_at,
        reportsCount: user.reports_count,
      })),
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("ListUsers error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}

export async function updateUserStatus(req, res) {
  try {
    const userId = Number(req.params.id);
    const { status } = req.body;

    if (!["Active", "Suspended"].includes(status)) {
      return res
        .status(400)
        .json({ message: "Status must be Active or Suspended." });
    }

    const [rows] = await pool.query("SELECT id, role FROM users WHERE id = ?", [
      userId,
    ]);

    const target = rows[0];

    if (!target) {
      return res.status(404).json({ message: "User not found." });
    }

    if (target.role === "Administrator") {
      return res
        .status(403)
        .json({ message: "Administrator accounts cannot be suspended." });
    }

    await pool.query("UPDATE users SET status = ? WHERE id = ?", [
      status,
      userId,
    ]);

    res.json({ id: userId, status });
  } catch (error) {
    console.error("UpdateUserStatus error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}

export async function updateNotificationPreferences(req, res) {
  try {
    const { matches, claims } = req.body;

    if (typeof matches !== "boolean" || typeof claims !== "boolean") {
      return res
        .status(400)
        .json({ message: "Invalid notification preferences." });
    }

    await pool.query(
      "UPDATE users SET notify_matches = ?, notify_claims = ? WHERE id = ?",
      [matches, claims, req.user.id],
    );

    res.json({ notifyMatches: matches, notifyClaims: claims });
  } catch (error) {
    console.error("UpdateNotificationPreferences error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}
