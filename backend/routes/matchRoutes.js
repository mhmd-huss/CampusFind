import express from "express";

import { authenticate } from "../middleware/authMiddleware.js";
import { getMatches } from "../controllers/matchController.js";

const router = express.Router();

// All match routes require an authenticated student
router.use(authenticate);

// Get matches belonging to the current student
router.get("/", getMatches);

export default router;