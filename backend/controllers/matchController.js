
import pool from "../config/database.js";

// Get matches involving the current student's reports
export async function getMatches(req, res) {
  try {
    const userId = Number(req.user?.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({
        message: "You must be logged in."
      });
    }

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

    // Only return matches involving this student's reports
    const whereCondition = `
      (lost.user_id = ? OR found.user_id = ?)
      AND lost.status = 'Approved'
      AND found.status = 'Approved'
    `;

    // Count matching records
    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total
       FROM matches m
       JOIN reports lost
         ON m.lost_report_id = lost.id
       JOIN reports found
         ON m.found_report_id = found.id
       WHERE ${whereCondition}`,
      [userId, userId]
    );

    const total = Number(countRows[0].total);

    // Retrieve matching pairs
    const [matches] = await pool.execute(
      `SELECT
         m.id AS match_id,
         m.score,
         m.reasons,
         m.created_at,

         lost.id AS lost_report_id,
         lost.user_id AS lost_user_id,
         lost.title AS lost_title,
         lost.description AS lost_description,
         lost.location AS lost_location,
         lost.image_path AS lost_image,
         DATE_FORMAT(lost.event_date, '%Y-%m-%d') AS lost_date,
         lost.type AS lost_type,
         lost.category_id AS lost_category_id,
         lc.name AS lost_category,

         found.id AS found_report_id,
         found.user_id AS found_user_id,
         found.title AS found_title,
         found.description AS found_description,
         found.location AS found_location,
         found.image_path AS found_image,
         DATE_FORMAT(found.event_date, '%Y-%m-%d') AS found_date,
         found.type AS found_type,
         found.category_id AS found_category_id,
         fc.name AS found_category

       FROM matches m

       JOIN reports lost
         ON m.lost_report_id = lost.id

       JOIN reports found
         ON m.found_report_id = found.id

       JOIN categories lc
         ON lost.category_id = lc.id

       JOIN categories fc
         ON found.category_id = fc.id

       WHERE ${whereCondition}

       ORDER BY m.score DESC, m.created_at DESC

       LIMIT ? OFFSET ?`,
      [userId, userId, limit, offset]
    );

    return res.status(200).json({
      matches,
      pagination: {
        currentPage: page,
        limit,
        totalMatches: total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error("Get matches error:", error);

    return res.status(500).json({
      message: "Could not retrieve matches."
    });
  }
}
