import { Router } from "express";
import { getGrades, upsertGrade } from "../controllers/gradeController";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/", getGrades);
router.post("/", upsertGrade);

export default router;