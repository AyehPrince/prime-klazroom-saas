import { Router } from "express";
import { getAssignments, createAssignment, updateAssignment, deleteAssignment } from "../controllers/assignmentController";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/", getAssignments);
router.post("/", createAssignment);
router.put("/:id", updateAssignment);
router.delete("/:id", deleteAssignment);

export default router;