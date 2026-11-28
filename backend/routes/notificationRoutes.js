import { Router } from "express";
import {
  listNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearNotifications,
} from "../controllers/notificationController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = Router();

// Every notification route needs a logged-in user.
router.use(authenticate);

router.get("/", listNotifications);
router.patch("/read-all", markAllAsRead);
router.patch("/:id/read", markAsRead);
router.delete("/", clearNotifications);
router.delete("/:id", deleteNotification);

export default router;
