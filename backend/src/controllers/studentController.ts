import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";

export const getStudents = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user?.tenantId!;

    const students = await prisma.student.findMany({
      where: { tenantId },
      include: {
        class: true,
        guardians: true,
        documents: true,
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getStudent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = req.user?.tenantId!;

    const student = await prisma.student.findFirst({
      where: { id: id as string, tenantId },
      include: {
        class: true,
        guardians: true,
        documents: true,
        grades: { include: { assignment: true } },
        attendance: true,
      },
    });

    if (!student) {
      res.status(404).json({ message: "Student not found" });
      return;
    }

    res.json(student);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const createStudent = async (req: AuthRequest, res: Response) => {
  try {
    const {
      name,
      dateOfBirth,
      gender,
      email,
      phone,
      address,
      bloodGroup,
      allergies,
      healthInsurance,
      classId,
      guardians,
    } = req.body;

    const tenantId = req.user?.tenantId!;

    // Auto-generate admission number
    const year = new Date().getFullYear();
    const count = await prisma.student.count({ where: { tenantId } });
    const admissionNumber = `SCH-${year}-${String(count + 1).padStart(4, "0")}`;

    const student = await prisma.student.create({
      data: {
        name,
        admissionNumber,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        gender,
        email,
        phone,
        address,
        bloodGroup,
        allergies,
        healthInsurance,
        classId: classId || null,
        tenantId,
        guardians: {
          create: guardians || [],
        },
      },
      include: {
        guardians: true,
        class: true,
      },
    });

    res.status(201).json(student);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateStudent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      name,
      admissionNumber,
      dateOfBirth,
      gender,
      email,
      phone,
      address,
      bloodGroup,
      allergies,
      healthInsurance,
      classId,
    } = req.body;
    const tenantId = req.user?.tenantId!;

    const student = await prisma.student.updateMany({
      where: { id: id as string, tenantId },
      data: {
        name,
        admissionNumber,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        gender,
        email,
        phone,
        address,
        bloodGroup,
        allergies,
        healthInsurance,
        classId,
      },
    });

    res.json(student);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteStudent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = req.user?.tenantId!;

    await prisma.student.deleteMany({
      where: { id: id as string, tenantId },
    });

    res.json({ message: "Student deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};