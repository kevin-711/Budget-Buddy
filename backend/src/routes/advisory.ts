import express from "express";
import { getDebtAdvisory } from "../controllers/advisoryController";
import { isAuthenticated } from "../middleware/authMiddleware";

const router = express.Router();

router.get("/summary", isAuthenticated as any, getDebtAdvisory as any);

export default router;