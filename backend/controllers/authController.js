import bcrypt from "bcryptjs";
import pool from "../config/database.js";
import jwt from "jsonwebtoken";

export async function register(req, res) {
  try {
    const { firstName, lastName, email, password } = req.body;

    if (
      !firstName?.trim() ||
      !lastName?.trim() ||
      !email?.trim() ||
      !password
    ) {
      return res.status(400).json({ message: "Please fill in all fields." });
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return res
        .status(400)
        .json({ message: "Please enter a valid email address." });
    }

    if (password.length < 8) {
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters." });
    }

    const cleanEmail = email.trim().toLowerCase();

    const [existing] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [cleanEmail],
    );

    if (existing.length > 0) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await pool.query(
      "INSERT INTO users (first_name, last_name, email, password_hash) VALUES (?, ?, ?, ?)",
      [firstName.trim(), lastName.trim(), cleanEmail, passwordHash],
    );

    res.status(201).json({ message: "Account created successfully." });
  } catch (error) {
    console.error("Register error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res
        .status(400)
        .json({ message: "Please enter your email and password." });
    }

    const [rows] = await pool.query(
      "SELECT id, first_name, last_name, email, phone, notify_matches, notify_claims, password_hash, role, status FROM users WHERE email = ?",
      [email.trim().toLowerCase()],
    );

    const user = rows[0];

    // Same message for "no such email" and "wrong password",
    // so nobody can use this endpoint to find out which emails exist.
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    if (user.status === "Suspended") {
      return res
        .status(403)
        .json({ message: "This account has been suspended." });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.json({
      token,
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        phone: user.phone,
        notifyMatches: Boolean(user.notify_matches),
        notifyClaims: Boolean(user.notify_claims),
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}

export async function getMe(req, res) {
  try {
    const [rows] = await pool.query(
      "SELECT id, first_name, last_name, email, phone, notify_matches, notify_claims, role FROM users WHERE id = ?",
      [req.user.id],
    );

    const user = rows[0];

    res.json({
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        phone: user.phone,
        notifyMatches: Boolean(user.notify_matches),
        notifyClaims: Boolean(user.notify_claims),
        role: user.role,
      },
    });
  } catch (error) {
    console.error("GetMe error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}
