import { Router } from "express";
import { getAttendance, submitAttendance } from "../controllers/attendanceController";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/", getAttendance);
router.post("/", submitAttendance);

export default router;