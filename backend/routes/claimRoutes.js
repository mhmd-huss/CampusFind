import { Router } from "express";
import { createClaim, listMyClaims } from "../controllers/claimController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticate);

router.post("/", createClaim);
router.get("/mine", listMyClaims);

export default router;
