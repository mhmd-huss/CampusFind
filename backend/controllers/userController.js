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
