import { Router } from "express";
import {
  updateProfile,
  changePassword,
} from "../controllers/userController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = Router();

router.put("/me", authenticate, updateProfile);
router.put("/me/password", authenticate, changePassword);

export default router;
