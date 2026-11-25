import { Router } from "express";
import {
  createClaim,
  listMyClaims,
  listAllClaims,
  reviewClaim,
} from "../controllers/claimController.js";
import { authenticate, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticate);

router.post("/", createClaim);
router.get("/mine", listMyClaims);
router.get("/", requireAdmin, listAllClaims);
router.patch("/:id/review", requireAdmin, reviewClaim);

export default router;
