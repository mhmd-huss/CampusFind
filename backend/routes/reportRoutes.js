
import express from "express";

import upload from "../config/upload.js";
import { authenticate } from "../middleware/authMiddleware.js";

import {
  createReport,
  listReports,
  getMyReports,
  getReportById
} from "../controllers/reportController.js";

const router = express.Router();

// Get the current student's reports
// Authentication required
router.get("/mine", authenticate, getMyReports);

// Get approved reports (public)
router.get("/", listReports);

// Get one approved report (public)
router.get("/:id", getReportById);

// Create a report (authentication required)
router.post(
  "/",
  authenticate,
  upload.single("image"),
  createReport
);

// Handle image upload errors
router.use((error, req, res, next) => {
  if (error.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      message: "Image must be smaller than 5 MB.",
    });
  }

  return res.status(400).json({
    message: error.message || "Image upload failed.",
  });
});

export default router;
