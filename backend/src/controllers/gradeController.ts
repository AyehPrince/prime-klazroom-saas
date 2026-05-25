import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";

export const getGrades = async (req: AuthRequest, res: Response) => {
  try {
    const { assignmentId, studentId } = req.query;

    const grades = await prisma.grade.findMany({
      where: {
        ...(assignmentId && { assignmentId: assignmentId as string }),
        ...(studentId && { studentId: studentId as string }),
      },
      include: { student: true, assignment: true },
    });

    res.json(grades);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const upsertGrade = async (req: AuthRequest, res: Response) => {
  try {
    const { studentId, assignmentId, score } = req.body;

    const grade = await prisma.grade.upsert({
      where: { studentId_assignmentId: { studentId, assignmentId } },
      update: { score },
      create: { studentId, assignmentId, score },
    });

    res.json(grade);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};