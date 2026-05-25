import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";

export const getAssignments = async (req: AuthRequest, res: Response) => {
  try {
    const { classId } = req.query;
    const tenantId = req.user?.tenantId!;

    const assignments = await prisma.assignment.findMany({
      where: { classId: classId as string, class: { tenantId } },
      include: { class: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(assignments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const createAssignment = async (req: AuthRequest, res: Response) => {
  try {
    const { title, type, dueDate, maxScore, classId } = req.body;

    const assignment = await prisma.assignment.create({
      data: { title, type, dueDate: new Date(dueDate), maxScore, classId },
    });

    res.status(201).json(assignment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateAssignment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, type, dueDate, maxScore } = req.body;

    const assignment = await prisma.assignment.update({
      where: { id: id as string },
      data: { title, type, dueDate: new Date(dueDate), maxScore },
    });

    res.json(assignment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteAssignment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.assignment.delete({ where: { id: id as string } });

    res.json({ message: "Assignment deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};