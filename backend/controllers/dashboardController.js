
import pool from "../config/database.js";

// STUDENT DASHBOARD
export async function getStudentDashboard(req, res) {
  try {
    const userId = Number(req.user?.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({
        message: "You must be logged in."
      });
    }

    // 1. Student report statistics
    const [statsRows] = await pool.execute(
      `SELECT
         COUNT(*) AS totalReports,
         COALESCE(SUM(type = 'Lost'), 0) AS lostReports,
         COALESCE(SUM(type = 'Found'), 0) AS foundReports,
         COALESCE(SUM(returned_at IS NOT NULL), 0) AS returnedItems
       FROM reports
       WHERE user_id = ?`,
      [userId]
    );

    // 2. Count potential matches belonging to this student
    const [matchCountRows] = await pool.execute(
      `SELECT COUNT(*) AS totalMatches
       FROM matches m
       JOIN reports lost
         ON m.lost_report_id = lost.id
       JOIN reports found
         ON m.found_report_id = found.id
       WHERE (lost.user_id = ? OR found.user_id = ?)
       AND lost.status = 'Approved'
       AND found.status = 'Approved'`,
      [userId, userId]
    );

    // 3. Retrieve two best matches for the dashboard
    const [recentMatches] = await pool.execute(
      `SELECT
         m.id AS match_id,
         m.score,
         m.reasons,
         lost.title AS lost_title,
         found.title AS found_title,
         lost.location AS location
       FROM matches m
       JOIN reports lost
         ON m.lost_report_id = lost.id
       JOIN reports found
         ON m.found_report_id = found.id
       WHERE (lost.user_id = ? OR found.user_id = ?)
       AND lost.status = 'Approved'
       AND found.status = 'Approved'
       ORDER BY m.score DESC, m.created_at DESC
       LIMIT 2`,
      [userId, userId]
    );

    // 4. Retrieve latest approved campus reports
    const [recentReports] = await pool.execute(
      `SELECT
         r.id,
         r.title,
         c.name AS category,
         r.location,
         r.type,
         r.created_at
       FROM reports r
       JOIN categories c ON r.category_id = c.id
       WHERE r.status = 'Approved'
       ORDER BY r.created_at DESC, r.id DESC
       LIMIT 3`
    );

    const stats = statsRows[0];

    return res.status(200).json({
      stats: {
        totalReports: Number(stats.totalReports),
        lostReports: Number(stats.lostReports),
        foundReports: Number(stats.foundReports),
        potentialMatches: Number(matchCountRows[0].totalMatches),
        returnedItems: Number(stats.returnedItems)
      },
      suggestions: recentMatches,
      recentReports
    });

  } catch (error) {
    console.error("Student dashboard error:", error);

    return res.status(500).json({
      message: "Could not retrieve student dashboard."
    });
  }
}


// ADMIN DASHBOARD
export async function getAdminDashboard(req, res) {
  try {
    // Verify administrator role
    if (req.user?.role !== "Administrator") {
      return res.status(403).json({
        message: "Administrator access required."
      });
    }

    // 1. Dashboard statistics
    const [
      pendingReportRows,
      pendingClaimRows,
      userRows,
      matchRows,
      returnedRows
    ] = await Promise.all([

      pool.execute(
        "SELECT COUNT(*) AS total FROM reports WHERE status = 'Pending'"
      ),

      pool.execute(
        "SELECT COUNT(*) AS total FROM claims WHERE status = 'Pending'"
      ),

      pool.execute(
        "SELECT COUNT(*) AS total FROM users"
      ),

      pool.execute(
        "SELECT COUNT(*) AS total FROM matches"
      ),

      pool.execute(
        "SELECT COUNT(*) AS total FROM reports WHERE returned_at IS NOT NULL"
      )

    ]);

    // 2. Latest pending reports
    const [pendingReports] = await pool.execute(
      `SELECT
         r.id,
         r.title AS item,
         r.type,
         CONCAT(u.first_name, ' ', u.last_name) AS submittedBy,
         DATE_FORMAT(r.created_at, '%b %e, %Y') AS date,
         r.status
       FROM reports r
       JOIN users u ON r.user_id = u.id
       WHERE r.status = 'Pending'
       ORDER BY r.created_at DESC, r.id DESC
       LIMIT 5`
    );

    // 3. Latest pending claims (read-only dashboard display)
    const [pendingClaims] = await pool.execute(
      `SELECT
         c.id,
         r.title AS item,
         CONCAT(u.first_name, ' ', u.last_name) AS claimant,
         DATE_FORMAT(c.created_at, '%b %e, %Y') AS date,
         c.status
       FROM claims c
       JOIN reports r ON c.report_id = r.id
       JOIN users u ON c.user_id = u.id
       WHERE c.status = 'Pending'
       ORDER BY c.created_at DESC, c.id DESC
       LIMIT 5`
    );

    return res.status(200).json({
      stats: {
        pendingReports: Number(pendingReportRows[0][0].total),
        pendingClaims: Number(pendingClaimRows[0][0].total),
        registeredUsers: Number(userRows[0][0].total),
        totalMatches: Number(matchRows[0][0].total),
        returnedItems: Number(returnedRows[0][0].total)
      },
      pendingReports,
      pendingClaims
    });

  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      message: "Could not retrieve admin dashboard."
    });
  }
}
