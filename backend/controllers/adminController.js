
import pool from "../config/database.js";
import {
  scoreReports,
  MATCH_THRESHOLD
} from "../services/matching.js";

import { createNotification } from "../services/notificationService.js";
// Get all reports for the administrator

export async function listAllReports(req, res) {
  try {
    const search = (req.query.search || "").trim();
    const status = (req.query.status || "").trim();
    const type = (req.query.type || "").trim();
    const category = (req.query.category || "").trim();

    // Pagination
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const offset = (page - 1) * limit;

    // Build SQL conditions dynamically
    const conditions = [];
    const values = [];

    // Filter by status
    if (status && status !== "All") {
      if (!["Pending", "Approved", "Rejected"].includes(status)) {
        return res.status(400).json({
          message: "Invalid report status."
        });
      }

      conditions.push("r.status = ?");
      values.push(status);
    }

    // Filter by report type
    if (type && type !== "All") {
      if (!["Lost", "Found"].includes(type)) {
        return res.status(400).json({
          message: "Invalid report type."
        });
      }

      conditions.push("r.type = ?");
      values.push(type);
    }

    // Filter by category
    if (category && category !== "All") {
      conditions.push("c.name = ?");
      values.push(category);
    }

    // Search by title, description, location,
    // report ID, student name or email
    if (search) {
      conditions.push(`
        (
          r.title LIKE ?
          OR r.description LIKE ?
          OR r.location LIKE ?
          OR CAST(r.id AS CHAR) LIKE ?
          OR CONCAT(u.first_name, ' ', u.last_name) LIKE ?
          OR u.email LIKE ?
        )
      `);

      const keyword = `%${search}%`;

      values.push(
        keyword,
        keyword,
        keyword,
        keyword,
        keyword,
        keyword
      );
    }

    // Create WHERE clause
    const whereClause = conditions.length > 0
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    // Count matching reports
    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total
       FROM reports r
       JOIN categories c
         ON r.category_id = c.id
       JOIN users u
         ON r.user_id = u.id
       ${whereClause}`,
      values
    );

    const total = Number(countRows[0].total);

    // Retrieve reports with student information
    const [reports] = await pool.execute(
      `SELECT
         r.id,
         r.user_id,
         CONCAT(u.first_name, ' ', u.last_name) AS submittedBy,
         u.email AS user_email,
         r.title,
         r.description,
         c.name AS category,
         r.type,
         r.location,
         DATE_FORMAT(r.event_date, '%Y-%m-%d') AS date,
         r.contact,
         r.image_path,
         r.status,
         r.created_at,
         r.returned_at

       FROM reports r

       JOIN users u
         ON r.user_id = u.id

       JOIN categories c
         ON r.category_id = c.id

       ${whereClause}

       ORDER BY r.created_at DESC, r.id DESC

       LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    );

    return res.status(200).json({
      reports,
      pagination: {
        currentPage: page,
        limit,
        totalReports: total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error("Admin list reports error:", error);

    return res.status(500).json({
      message: "Could not retrieve reports."
    });
  }
}


// Approve a pending report

export async function approveReport(req, res) {
  const reportId = Number(req.params.id);

  if (!Number.isInteger(reportId) || reportId <= 0) {
    return res.status(400).json({
      message: "Invalid report ID."
    });
  }

  let connection;

  try {
    // Get a database connection for the transaction
    connection = await pool.getConnection();

    await connection.beginTransaction();

    // Retrieve the report and its category
    const [reportRows] = await connection.execute(
      `SELECT
         r.id,
         r.user_id,
         r.type,
         r.title,
         r.description,
         r.location,
         DATE_FORMAT(r.event_date, '%Y-%m-%d') AS event_date,
         c.name AS category,
         r.status
       FROM reports r
       JOIN categories c ON r.category_id = c.id
       WHERE r.id = ?
       FOR UPDATE`,
      [reportId]
    );

    if (reportRows.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Report not found."
      });
    }

    const report = reportRows[0];

    // Only Pending reports can be approved
    if (report.status !== "Pending") {
      await connection.rollback();

      return res.status(409).json({
        message: "Only pending reports can be approved."
      });
    }

    // Update the report status
    const [updateResult] = await connection.execute(
      `UPDATE reports
       SET status = 'Approved'
       WHERE id = ?
       AND status = 'Pending'`,
      [reportId]
    );

    if (updateResult.affectedRows !== 1) {
      await connection.rollback();

      return res.status(409).json({
        message: "The report status has already changed."
      });
    }

    // Find reports with the opposite type
    const oppositeType =
      report.type === "Lost" ? "Found" : "Lost";

    const [candidates] = await connection.execute(
      `SELECT
         r.id,
         r.user_id,
         r.type,
         r.title,
         r.description,
         r.location,
         DATE_FORMAT(r.event_date, '%Y-%m-%d') AS event_date,
         c.name AS category
       FROM reports r
       JOIN categories c ON r.category_id = c.id
       WHERE r.status = 'Approved'
       AND r.type = ?
       AND r.id <> ?`,
      [oppositeType, reportId]
    );

    let matchesCreated = 0;
    const createdMatches = [];

    // Compare the newly approved report with each candidate
    for (const candidate of candidates) {

      // Always store Lost first and Found second
      const lostReport =
        report.type === "Lost" ? report : candidate;

      const foundReport =
        report.type === "Found" ? report : candidate;

      const result = scoreReports(lostReport, foundReport);

      // Ignore incompatible or low-scoring pairs
      if (
        !result.isCompatible ||
        result.score < MATCH_THRESHOLD
      ) {
        continue;
      }

      // Save the match, avoiding duplicate pairs
      const [insertResult] = await connection.execute(
        `INSERT IGNORE INTO matches
         (lost_report_id, found_report_id, score, reasons)
         VALUES (?, ?, ?, ?)`,
        [
          lostReport.id,
          foundReport.id,
          result.score,
          result.reasons.join("; ")
        ]
      );

      // Count only newly inserted matches
      if (insertResult.affectedRows === 1) {
        matchesCreated++;

        createdMatches.push({
          lostReportId: lostReport.id,
          foundReportId: foundReport.id,
          lostUserId: lostReport.user_id,
          foundUserId: foundReport.user_id,
          score: result.score,
          reasons: result.reasons
        });
      }
    }

    // Commit the approval and matching results together
    await connection.commit();
    // Notify the owner that their report was approved
    await createNotification(
      report.user_id,
      "Report approved",
      `Your report "${report.title}" has been approved and is now visible to students.`,
      "/reports"
    );
    // Notify both owners of every newly created match.
    // Use a Set to avoid notifying the same user twice
    // if both reports belong to that user.
    for (const match of createdMatches) {
      const recipients = new Set([
        match.lostUserId,
        match.foundUserId
      ]);

      for (const userId of recipients) {
        await createNotification(
          userId,
          "Possible match found",
          "A potential match was found for one of your reports. Open Matches to review the details.",
          "/matches"
        );
      }
    }

    return res.status(200).json({
      message: "Report approved successfully.",
      reportId,
      matchesCreated,
      matches: createdMatches
    });

  } catch (error) {

    // Undo database changes if something failed
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Rollback failed:", rollbackError.message);
      }
    }

    console.error("Approve report error:", error);

    return res.status(500).json({
      message: "Could not approve report."
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
}



// Reject a pending report

export async function rejectReport(req, res) {
  try {
    const reportId = Number(req.params.id);

    if (!Number.isInteger(reportId) || reportId <= 0) {
      return res.status(400).json({
        message: "Invalid report ID."
      });
    }

    // Retrieve the report and its owner
    const [reports] = await pool.execute(
      `SELECT id, user_id, title, status
       FROM reports
       WHERE id = ?`,
      [reportId]
    );

    // Check whether the report exists
    if (reports.length === 0) {
      return res.status(404).json({
        message: "Report not found."
      });
    }

    // Only Pending reports can be rejected
    if (reports[0].status !== "Pending") {
      return res.status(409).json({
        message: "Only pending reports can be rejected."
      });
    }

    // Update the report status
    const [result] = await pool.execute(
      `UPDATE reports
       SET status = 'Rejected'
       WHERE id = ?
       AND status = 'Pending'`,
      [reportId]
    );

    if (result.affectedRows === 0) {
      return res.status(409).json({
        message: "The report status has already changed."
      });
    }

    // Notify the owner only after successful rejection
    await createNotification(
      reports[0].user_id,
      "Report rejected",
      `Your report "${reports[0].title}" was rejected by an administrator.`,
      "/dashboard"
    );

    return res.status(200).json({
      message: "Report rejected successfully.",
      reportId
    });

  } catch (error) {
    console.error("Reject report error:", error);

    return res.status(500).json({
      message: "Could not reject report."
    });
  }
}