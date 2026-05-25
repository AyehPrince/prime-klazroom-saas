import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";
import { Response } from "express";

const router = Router();

router.use(authenticate);

router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user?.tenantId!;
    const terms = await prisma.term.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
    });
    res.json(terms);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/", requireRole("ADMIN"), async (req: AuthRequest, res: Response) => {
  try {
    const { name, startDate, endDate } = req.body;
    const tenantId = req.user?.tenantId!;
    const term = await prisma.term.create({
      data: { name, startDate: new Date(startDate), endDate: new Date(endDate), tenantId },
    });
    res.status(201).json(term);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", requireRole("ADMIN"), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.term.deleteMany({ where: { id: id as string } });
    res.json({ message: "Term deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;