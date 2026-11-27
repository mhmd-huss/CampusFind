import { Router } from "express";

// Person A's routes
import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import notificationRoutes from "./notificationRoutes.js";
import claimRoutes from "./claimRoutes.js";

// Person B's routes
import reportRoutes from "./reportRoutes.js";
import matchRoutes from "./matchRoutes.js";
import adminRoutes from "./adminRoutes.js";
import dashboardRoutes from "./dashboardRoutes.js";

const router = Router();

// Person A's routes
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/notifications", notificationRoutes);
router.use("/claims", claimRoutes);

// Person B's routes
router.use("/reports", reportRoutes);
router.use("/matches", matchRoutes);
router.use("/admin/reports", adminRoutes);
router.use("/dashboard", dashboardRoutes);

export default router;