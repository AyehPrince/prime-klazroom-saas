import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, AuthRequest } from "../middleware/auth";
import { Response } from "express";

const router = Router();

router.use(authenticate);

router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user?.tenantId!;

    const [totalStudents, totalClasses, totalTeachers] = await Promise.all([
      prisma.student.count({ where: { tenantId } }),
      prisma.class.count({ where: { tenantId } }),
      prisma.user.count({ where: { tenantId, role: "TEACHER" } }),
    ]);

    res.json({ totalStudents, totalClasses, totalTeachers });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/performance", async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user?.tenantId!;

    const classes = await prisma.class.findMany({
      where: { tenantId },
      include: {
        assignments: {
          include: {
            grades: true,
          },
        },
      },
    });

    const performance = classes.map((cls) => {
      const allGrades = cls.assignments.flatMap((a) => a.grades);
      const allMaxScores = cls.assignments.flatMap((a) =>
        a.grades.map(() => a.maxScore)
      );

      const average =
        allGrades.length === 0
          ? 0
          : Math.round(
              (allGrades.reduce((sum, g) => sum + g.score, 0) /
                allMaxScores.reduce((sum, m) => sum + m, 0)) *
                100
            );

      return {
        className: `${cls.level === "PRIMARY" ? "Class" : "JHS"} ${cls.stage} — ${cls.name}`,
        average,
      };
    });

    res.json(performance);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;