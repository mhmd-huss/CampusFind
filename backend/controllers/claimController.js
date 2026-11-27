import pool from "../config/database.js";
import { createNotification } from "../services/notificationService.js";

const DEFAULT_APPROVAL_NOTE =
  "Your claim has been approved. Please contact the administration to arrange collection.";

const OTHER_CLAIM_NOTE = "This item has been returned to another student.";

export async function createClaim(req, res) {
  try {
    const reportId = Number(req.body.reportId);
    const message = req.body.message?.trim();

    if (!Number.isInteger(reportId) || reportId < 1 || !message) {
      return res.status(400).json({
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

export async function listAllClaims(req, res) {
  try {
    const { search = "", status = "All" } = req.query;

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
    const offset = (page - 1) * limit;

    const conditions = [];
    const values = [];

    if (search.trim()) {
      conditions.push(
        "(r.title LIKE ? OR CONCAT(u.first_name, ' ', u.last_name) LIKE ?)",
      );
      values.push(`%${search.trim()}%`, `%${search.trim()}%`);
    }

    if (status !== "All") {
      conditions.push("c.status = ?");
      values.push(status);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const from = `FROM claims c
                  JOIN reports r ON r.id = c.report_id
                  JOIN categories cat ON cat.id = r.category_id
                  JOIN users u ON u.id = c.user_id`;

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total ${from} ${where}`,
      values,
    );

    const [rows] = await pool.query(
      `SELECT c.id, c.message, c.status, c.admin_note, c.created_at,
              r.title, r.location, r.returned_at, cat.name AS category,
              u.first_name, u.last_name
       ${from}
       ${where}
       ORDER BY c.created_at DESC
       LIMIT ? OFFSET ?`,
      [...values, limit, offset],
    );

    const total = countRows[0].total;

    res.json({
      claims: rows.map((row) => ({
        id: row.id,
        item: row.title,
        category: row.category,
        location: row.location,
        claimant: `${row.first_name} ${row.last_name}`,
        claimDate: row.created_at,
        status: row.status,
        message: row.message,
        adminNote: row.admin_note,
        returnedAt: row.returned_at,
      })),
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("ListAllClaims error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}

export async function reviewClaim(req, res) {
  try {
    const claimId = Number(req.params.id);
    const { status } = req.body;
    const adminNote = req.body.adminNote?.trim() || "";

    if (!["Pending", "Approved", "Rejected"].includes(status)) {
      return res
        .status(400)
        .json({ message: "Status must be Pending, Approved, or Rejected." });
    }

    if (status === "Rejected" && !adminNote) {
      return res
        .status(400)
        .json({ message: "Please explain why this claim is being rejected." });
    }

    if (adminNote.length > 500) {
      return res
        .status(400)
        .json({ message: "The response must be 500 characters or less." });
    }

    const [rows] = await pool.query(
      `SELECT c.id, c.user_id, c.status, r.title, r.returned_at
       FROM claims c
       JOIN reports r ON r.id = c.report_id
       WHERE c.id = ?`,
      [claimId],
    );

    const claim = rows[0];

    if (!claim) {
      return res.status(404).json({ message: "Claim not found." });
    }

    if (claim.returned_at) {
      return res.status(409).json({
        message:
          "This item was already handed over, so its claims can no longer be changed.",
      });
    }

    // Reopen: clear the decision and go back to Pending.
    if (status === "Pending") {
      await pool.query(
        `UPDATE claims
         SET status = 'Pending', admin_note = NULL, reviewed_by = NULL, reviewed_at = NULL
         WHERE id = ?`,
        [claimId],
      );

      return res.json({ id: claimId, status, adminNote: null });
    }

    const finalNote = adminNote || DEFAULT_APPROVAL_NOTE;

    await pool.query(
      `UPDATE claims
       SET status = ?, admin_note = ?, reviewed_by = ?, reviewed_at = NOW()
       WHERE id = ?`,
      [status, finalNote, req.user.id, claimId],
    );

    await createNotification(
      claim.user_id,
      status === "Approved" ? "Claim approved" : "Claim not approved",
      status === "Approved"
        ? `Your claim for "${claim.title}" was approved.`
        : `Your claim for "${claim.title}" was not approved.`,
      "/claims",
    );

    res.json({ id: claimId, status, adminNote: finalNote });
  } catch (error) {
    console.error("ReviewClaim error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}

export async function markHandedOver(req, res) {
  try {
    const claimId = Number(req.params.id);

    const [rows] = await pool.query(
      `SELECT c.id, c.user_id, c.report_id, c.status, r.title, r.returned_at
       FROM claims c
       JOIN reports r ON r.id = c.report_id
       WHERE c.id = ?`,
      [claimId],
    );

    const claim = rows[0];

    if (!claim) {
      return res.status(404).json({ message: "Claim not found." });
    }

    if (claim.status !== "Approved") {
      return res
        .status(400)
        .json({
          message: "Only approved claims can be marked as handed over.",
        });
    }

    if (claim.returned_at) {
      return res
        .status(409)
        .json({ message: "This item has already been handed over." });
    }

    await pool.query("UPDATE reports SET returned_at = NOW() WHERE id = ?", [
      claim.report_id,
    ]);

    // Close the other pending claims on the same item.
    const [others] = await pool.query(
      "SELECT id, user_id FROM claims WHERE report_id = ? AND id != ? AND status = 'Pending'",
      [claim.report_id, claimId],
    );

    if (others.length > 0) {
      await pool.query(
        `UPDATE claims
         SET status = 'Rejected', admin_note = ?, reviewed_by = ?, reviewed_at = NOW()
         WHERE report_id = ? AND id != ? AND status = 'Pending'`,
        [OTHER_CLAIM_NOTE, req.user.id, claim.report_id, claimId],
      );

      for (const other of others) {
        await createNotification(
          other.user_id,
          "Claim not approved",
          `"${claim.title}" was returned to another student.`,
          "/claims",
        );
      }
    }

    await createNotification(
      claim.user_id,
      "Item handed over",
      `"${claim.title}" has been marked as handed over to you.`,
      "/claims",
    );

    res.json({ id: claimId, returnedAt: new Date() });
  } catch (error) {
    console.error("MarkHandedOver error:", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  }
}
