
import express from "express";

import {
  authenticate,
  requireAdmin
} from "../middleware/authMiddleware.js";

import {
  getStudentDashboard,
  getAdminDashboard
} from "../controllers/dashboardController.js";

const router = express.Router();

// Student dashboard
router.get("/student", authenticate, getStudentDashboard);

// Administrator dashboard
router.get("/admin", authenticate, requireAdmin, getAdminDashboard);

export default router;
