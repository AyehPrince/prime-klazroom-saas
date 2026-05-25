import { Router } from "express";
import { getClasses, getClass, createClass, updateClass, deleteClass } from "../controllers/classController";
import { authenticate, requireRole } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/", getClasses);
router.get("/:id", getClass);
router.post("/", requireRole("ADMIN"), createClass);
router.put("/:id", requireRole("ADMIN"), updateClass);
router.delete("/:id", requireRole("ADMIN"), deleteClass);

export default router;