import { Router } from "express";
import {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
} from "../controllers/studentController";
import { authenticate, requireRole } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/", getStudents);
router.get("/:id", getStudent);
router.post("/", requireRole("ADMIN"), createStudent);
router.put("/:id", requireRole("ADMIN"), updateStudent);
router.delete("/:id", requireRole("ADMIN"), deleteStudent);

export default router;