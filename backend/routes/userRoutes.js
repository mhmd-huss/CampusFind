import { Router } from "express";
import {
  updateProfile,
  changePassword,
  listUsers,
  updateUserStatus,
  updateNotificationPreferences,
} from "../controllers/userController.js";
import { authenticate, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.put("/me", authenticate, updateProfile);
router.put("/me/password", authenticate, changePassword);
router.put("/me/notifications", authenticate, updateNotificationPreferences);

router.get("/", authenticate, requireAdmin, listUsers);
router.patch("/:id/status", authenticate, requireAdmin, updateUserStatus);

export default router;
