
import pool from "../config/database.js";
import { unlink } from "node:fs/promises";

// Delete an uploaded image if the report cannot be created
async function deleteUploadedImage(file) {
  if (!file?.path) return;

  try {
    await unlink(file.path);
  } catch (error) {
    console.error("Could not delete uploaded image:", error.message);
  }
}

// Check whether the date is a valid YYYY-MM-DD calendar date
function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

// Create a new lost or found report
export async function createReport(req, res) {
  try {
    // Get the logged-in user's ID
    const userId = Number(req.user?.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      await deleteUploadedImage(req.file);

      return res.status(401).json({
        message: "You must be logged in to create a report.",
      });
    }

    // Read the submitted form information
    const type = typeof req.body.type === "string"
      ? req.body.type.trim()
      : "";

    const title = typeof req.body.title === "string"
      ? req.body.title.trim()
      : "";

    const category = typeof req.body.category === "string"
      ? req.body.category.trim()
      : "";

    const description = typeof req.body.description === "string"
      ? req.body.description.trim()
      : "";

    const location = typeof req.body.location === "string"
      ? req.body.location.trim()
      : "";

    const eventDate = typeof req.body.date === "string"
      ? req.body.date.trim()
      : "";

    const contact = typeof req.body.contact === "string"
      ? req.body.contact.trim()
      : "";

    // Validate required fields
    if (
      !type ||
      !title ||
      !category ||
      !description ||
      !location ||
      !eventDate ||
      !contact
    ) {
      await deleteUploadedImage(req.file);

      return res.status(400).json({
        message: "Please complete all required fields.",
      });
    }

    // Validate report type
    if (!["Lost", "Found"].includes(type)) {
      await deleteUploadedImage(req.file);

      return res.status(400).json({
        message: "Report type must be Lost or Found.",
      });
    }

    // Validate field lengths
    if (title.length > 80) {
      await deleteUploadedImage(req.file);

      return res.status(400).json({
        message: "Title cannot exceed 80 characters.",
      });
    }

    if (description.length > 1000) {
      await deleteUploadedImage(req.file);

      return res.status(400).json({
        message: "Description cannot exceed 1000 characters.",
      });
    }

    if (location.length > 150 || contact.length > 150) {
      await deleteUploadedImage(req.file);

      return res.status(400).json({
        message: "Location and contact cannot exceed 150 characters.",
      });
    }

    // Validate event date
    if (!isValidDate(eventDate)) {
      await deleteUploadedImage(req.file);

      return res.status(400).json({
        message: "Please provide a valid date.",
      });
    }

    // Find the category ID using its name
    const [categories] = await pool.execute(
      "SELECT id FROM categories WHERE name = ?",
      [category]
    );

    if (categories.length === 0) {
      await deleteUploadedImage(req.file);

      return res.status(400).json({
        message: "The selected category does not exist.",
      });
    }

    const categoryId = categories[0].id;

    // Save the uploaded image path, if an image exists
    const imagePath = req.file
      ? `/uploads/reports/${req.file.filename}`
      : null;

    // Insert the report into MySQL
    const [result] = await pool.execute(
      `INSERT INTO reports
       (user_id, category_id, type, title, description,
        location, event_date, contact, image_path, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
      [
        userId,
        categoryId,
        type,
        title,
        description,
        location,
        eventDate,
        contact,
        imagePath,
      ]
    );

    // Send successful response
    return res.status(201).json({
      message: "Report created successfully.",
      report: {
        id: result.insertId,
        user_id: userId,
        category_id: categoryId,
        category,
        type,
        title,
        description,
        location,
        event_date: eventDate,
        contact,
        image_path: imagePath,
        status: "Pending",
      },
    });

  } catch (error) {
    await deleteUploadedImage(req.file);

    console.error("Create report error:", error);

    return res.status(500).json({
      message: "An error occurred while creating the report.",
    });
  }
}

export async function listReports(req, res) {
  try {
    // Read query parameters
    const search = (req.query.search || "").trim();
    const type = (req.query.type || "").trim();
    const category = (req.query.category || "").trim();
    const location = (req.query.location || "").trim();

    // Pagination
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const requestedLimit =
      Number.parseInt(req.query.limit, 10) || 10;

    const limit = Math.min(50, Math.max(1, requestedLimit));
    const offset = (page - 1) * limit;

    // Public users can only browse approved reports
    const conditions = [
      "r.status = ?",
      "r.returned_at IS NULL"
    ];
    const values = ["Approved"];

    // Filter by report type
    if (type && type !== "All") {
      if (!["Lost", "Found"].includes(type)) {
        return res.status(400).json({
          message: "Invalid report type.",
        });
      }

      conditions.push("r.type = ?");
      values.push(type);
    }

    // Filter by category
    if (category && category !== "All categories") {
      conditions.push("c.name = ?");
      values.push(category);
    }

    // Search title, description, location and category
    if (search) {
      conditions.push(`
        (
          r.title LIKE ?
          OR r.description LIKE ?
          OR r.location LIKE ?
          OR c.name LIKE ?
        )
      `);

      const keyword = `%${search}%`;

      values.push(keyword, keyword, keyword, keyword);
    }

    // Filter by location
    if (location) {
      conditions.push("r.location LIKE ?");
      values.push(`%${location}%`);
    }

    const whereClause = conditions.join(" AND ");

    // Count matching reports
    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total
       FROM reports r
       JOIN categories c ON r.category_id = c.id
       WHERE ${whereClause}`,
      values
    );

    const total = Number(countRows[0].total);

    // Retrieve the reports for the current page
    const [reports] = await pool.execute(
      `SELECT
         r.id,
         r.title,
         r.description,
         c.name AS category,
         r.type,
         r.location,
         DATE_FORMAT(r.event_date, '%Y-%m-%d') AS date,
         r.image_path,
         r.created_at
       FROM reports r
       JOIN categories c ON r.category_id = c.id
       WHERE ${whereClause}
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
        totalPages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    console.error("List reports error:", error);

    return res.status(500).json({
      message: "Could not retrieve reports.",
    });
  }
}


// Get reports belonging to the logged-in student
export async function getMyReports(req, res) {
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

    // Count this student's reports
    const [countRows] = await pool.execute(
      "SELECT COUNT(*) AS total FROM reports WHERE user_id = ?",
      [userId]
    );

    const total = Number(countRows[0].total);

    // Retrieve this student's reports, regardless of status
    const [reports] = await pool.execute(
      `SELECT
         r.id,
         r.title,
         r.description,
         c.name AS category,
         r.type,
         r.location,
         DATE_FORMAT(r.event_date, '%Y-%m-%d') AS date,
         r.contact,
         r.image_path,
         r.status,
         r.returned_at,
         r.created_at
       FROM reports r
       JOIN categories c ON r.category_id = c.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC, r.id DESC
       LIMIT ? OFFSET ?`,
      [userId, limit, offset]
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
    console.error("Get my reports error:", error);

    return res.status(500).json({
      message: "Could not retrieve your reports."
    });
  }
}


// Get one publicly approved report by ID
export async function getReportById(req, res) {
  try {
    const reportId = Number(req.params.id);

    // Validate report ID
    if (!Number.isInteger(reportId) || reportId <= 0) {
      return res.status(400).json({
        message: "Invalid report ID."
      });
    }

    const [reports] = await pool.execute(
      `SELECT
         r.id,
         r.title,
         r.description,
         c.name AS category,
         r.type,
         r.location,
         DATE_FORMAT(r.event_date, '%Y-%m-%d') AS date,
         r.image_path,
         r.status,
         r.created_at
       FROM reports r
       JOIN categories c ON r.category_id = c.id
       WHERE r.id = ?
       AND r.status = 'Approved'
       AND r.returned_at IS NULL`,
      [reportId]
    );

    if (reports.length === 0) {
      return res.status(404).json({
        message: "Report not found."
      });
    }

    return res.status(200).json({
      report: reports[0]
    });

  } catch (error) {
    console.error("Get single report error:", error);

    return res.status(500).json({
      message: "Could not retrieve the report."
    });
  }
}
