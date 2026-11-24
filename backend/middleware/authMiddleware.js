import jwt from "jsonwebtoken";
import pool from "../config/database.js";

export async function authenticate(req, res, next) {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Please sign in." });
  }

  const token = header.split(" ")[1];

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res
      .status(401)
      .json({ message: "Your session has expired. Please sign in again." });
  }

  try {
    // Look the user up on every request, so a suspended user is blocked
    // immediately and a role change takes effect without a new login.
    const [rows] = await pool.query(
      "SELECT id, role, status FROM users WHERE id = ?",
      [payload.id],
    );

    const user = rows[0];

    if (!user) {
      return res.status(401).json({ message: "Please sign in again." });
    }

    if (user.status === "Suspended") {
      return res
        .status(403)
        .json({ message: "This account has been suspended." });
    }

    req.user = { id: user.id, role: user.role };
    next();
  } catch (error) {
    console.error("Authenticate error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user.role !== "Administrator") {
    return res.status(403).json({ message: "Administrator access required." });
  }
  next();
}
