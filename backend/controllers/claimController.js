import pool from "../config/database.js";

export async function createClaim(req, res) {
  try {
    const reportId = Number(req.body.reportId);
    const message = req.body.message?.trim();

    if (!Number.isInteger(reportId) || reportId < 1 || !message) {
      return res
        .status(400)
        .json({
          message: "Please choose an item and describe why it is yours.",
        });
    }

    if (message.length > 1000) {
      return res
        .status(400)
        .json({ message: "Your message must be 1000 characters or less." });
    }

    const [reports] = await pool.query(
      "SELECT id, user_id, type, status, returned_at FROM reports WHERE id = ?",
      [reportId],
    );

    const report = reports[0];

    if (!report) {
      return res.status(404).json({ message: "Report not found." });
    }

    if (
      report.type !== "Found" ||
      report.status !== "Approved" ||
      report.returned_at
    ) {
      return res
        .status(400)
        .json({ message: "This item is not available to claim." });
    }

    if (report.user_id === req.user.id) {
      return res
        .status(400)
        .json({ message: "You cannot claim your own report." });
    }

    const [existing] = await pool.query(
      "SELECT id FROM claims WHERE report_id = ? AND user_id = ?",
      [reportId, req.user.id],
    );

    if (existing.length > 0) {
      return res
        .status(409)
        .json({ message: "You have already claimed this item." });
    }

    const [result] = await pool.query(
      "INSERT INTO claims (report_id, user_id, message) VALUES (?, ?, ?)",
      [reportId, req.user.id, message],
    );

    res.status(201).json({ id: result.insertId, status: "Pending" });
  } catch (error) {
    console.error("CreateClaim error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}

export async function listMyClaims(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.message, c.status, c.admin_note, c.created_at,
              r.title, r.description, r.location, r.event_date, r.image_path,
              cat.name AS category
       FROM claims c
       JOIN reports r ON r.id = c.report_id
       JOIN categories cat ON cat.id = r.category_id
       WHERE c.user_id = ?
       ORDER BY c.created_at DESC`,
      [req.user.id],
    );

    res.json({
      claims: rows.map((row) => ({
        id: row.id,
        item: row.title,
        category: row.category,
        description: row.description,
        location: row.location,
        reportDate: row.event_date,
        claimDate: row.created_at,
        status: row.status,
        message: row.message,
        adminNote: row.admin_note,
        imageUrl: row.image_path,
      })),
    });
  } catch (error) {
    console.error("ListMyClaims error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}
