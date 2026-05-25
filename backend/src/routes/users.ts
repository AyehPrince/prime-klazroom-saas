import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";
import { Response } from "express";
import bcrypt from "bcryptjs";

const router = Router();

router.use(authenticate);

router.get("/teachers", async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user?.tenantId!;
    const { full } = req.query;

    const teachers = await prisma.user.findMany({
      where: { tenantId, role: "TEACHER" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        classes: full ? {
          select: {
            id: true,
            name: true,
            level: true,
            stage: true,
          }
        } : false,
      },
    });

    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/teachers", requireRole("ADMIN"), async (req: AuthRequest, res: Response) => {
  try {
    const { name, email, password } = req.body;
    const tenantId = req.user?.tenantId!;

    const existing = await prisma.user.findUnique({
      where: { email_tenantId: { email, tenantId } },
    });

    if (existing) {
      res.status(400).json({ message: "A user with this email already exists." });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const teacher = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "TEACHER",
        tenantId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    res.status(201).json(teacher);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", requireRole("ADMIN"), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = req.user?.tenantId!;

    await prisma.user.deleteMany({
      where: { id: id as string, tenantId, role: "TEACHER" },
    });

    res.json({ message: "Teacher removed." });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/school", async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user?.tenantId!;
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { id: true, name: true, slug: true },
    });
    res.json(tenant);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id/reset-password", requireRole("ADMIN"), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { password } = req.body;
    const tenantId = req.user?.tenantId!;

    if (!password || password.length < 6) {
      res.status(400).json({ message: "Password must be at least 6 characters." });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.updateMany({
      where: { id: id as string, tenantId, role: "TEACHER" },
      data: { password: hashedPassword },
    });

    res.json({ message: "Password reset successfully." });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/me/password", async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user?.userId!;

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      res.status(400).json({ message: "Current password is incorrect" });
      return;
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    res.json({ message: "Password updated successfully." });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;