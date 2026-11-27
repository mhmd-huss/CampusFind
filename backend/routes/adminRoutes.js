
import express from "express";

import {
  authenticate,
  requireAdmin
} from "../middleware/authMiddleware.js";

import {
  listAllReports,
  approveReport,
  rejectReport
} from "../controllers/adminController.js";

const router = express.Router();

// All routes below require an authenticated administrator
router.use(authenticate, requireAdmin);

// GET all reports
router.get("/", listAllReports);

// Approve a report
router.patch("/:id/approve", approveReport);

// Reject a report
router.patch("/:id/reject", rejectReport);

export default router;
