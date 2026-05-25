import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, AuthRequest } from "../middleware/auth";
import { Response } from "express";

const router = Router();

router.use(authenticate);

router.get("/student/:studentId", async (req: AuthRequest, res: Response) => {
  try {
    const { studentId } = req.params;
    const { termId } = req.query;
    const tenantId = req.user?.tenantId!;

    const student = await prisma.student.findFirst({
      where: { id: studentId as string, tenantId },
      include: {
        class: {
          include: {
            term: true,
            teacher: { select: { name: true } },
            students: {
              include: {
                grades: {
                  include: { assignment: true },
                },
              },
            },
            assignments: {
              where: termId ? { class: { termId: termId as string } } : {},
              include: {
                grades: {
                  where: { studentId: studentId as string },
                },
              },
            },
          },
        },
        guardians: true,
        attendance: {
          where: termId ? { class: { termId: termId as string } } : {},
        },
      },
    });

    if (!student) {
      res.status(404).json({ message: "Student not found" });
      return;
    }

    const assignments = student.class?.assignments || [];
    const totalScore = assignments.reduce((sum, a) => {
      const grade = a.grades[0];
      return sum + (grade ? grade.score : 0);
    }, 0);
    const totalMaxScore = assignments.reduce((sum, a) => sum + a.maxScore, 0);
    const average = totalMaxScore === 0 ? 0 : Math.round((totalScore / totalMaxScore) * 100);

    const attendanceTotal = student.attendance.length;
    const attendancePresent = student.attendance.filter((a) => a.status === "PRESENT").length;
    const attendanceRate = attendanceTotal === 0 ? 0 : Math.round((attendancePresent / attendanceTotal) * 100);

    // Calculate class position
    const classStudents = student.class?.students || [];
    const studentAverages = classStudents.map((s) => {
      const sAssignments = student.class?.assignments || [];
      const sGrades = s.grades.filter((g) =>
        sAssignments.some((a) => a.id === g.assignmentId)
      );
      const sTotalScore = sGrades.reduce((sum, g) => sum + g.score, 0);
      const sTotalMax = sAssignments.reduce((sum, a) => sum + a.maxScore, 0);
      const sAverage = sTotalMax === 0 ? 0 : (sTotalScore / sTotalMax) * 100;
      return { studentId: s.id, average: sAverage };
    });

    studentAverages.sort((a, b) => b.average - a.average);
    const position = studentAverages.findIndex((s) => s.studentId === studentId) + 1;
    const totalStudents = classStudents.length;

    res.json({
      student,
      assignments,
      totalScore,
      totalMaxScore,
      average,
      attendanceTotal,
      attendancePresent,
      attendanceRate,
      position,
      totalStudents,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;