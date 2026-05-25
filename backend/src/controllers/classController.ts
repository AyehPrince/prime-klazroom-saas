import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";

export const getClasses = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user?.tenantId!;

    const classes = await prisma.class.findMany({
      where: { tenantId },
      include: { teacher: { select: { id: true, name: true, email: true } }, term: true, students: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(classes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getClass = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = req.user?.tenantId!;

    const cls = await prisma.class.findFirst({
      where: { id: id as string, tenantId },
      include: {
        teacher: { select: { id: true, name: true, email: true } },
        term: true,
        students: true,
        assignments: true,
      },
    });

    if (!cls) {
      res.status(404).json({ message: "Class not found" });
      return;
    }

    res.json(cls);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const createClass = async (req: AuthRequest, res: Response) => {
  try {
    const { name, level, stage, teacherId, termId } = req.body;
    const tenantId = req.user?.tenantId!;

    const cls = await prisma.class.create({
      data: { name, level, stage, teacherId, termId, tenantId },
    });

    res.status(201).json(cls);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateClass = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, level, stage, teacherId, termId } = req.body;
    const tenantId = req.user?.tenantId!;

    const cls = await prisma.class.updateMany({
      where: { id: id as string, tenantId },
      data: { name, level, stage, teacherId, termId },
    });

    res.json(cls);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteClass = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = req.user?.tenantId!;

    await prisma.class.deleteMany({
      where: { id: id as string, tenantId },
    });

    res.json({ message: "Class deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};