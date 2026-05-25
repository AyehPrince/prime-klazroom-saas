import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";

export const getAttendance = async (req: AuthRequest, res: Response) => {
  try {
    const { classId, date } = req.query;

    const attendance = await prisma.attendance.findMany({
      where: {
        ...(classId && { classId: classId as string }),
        ...(date && { date: new Date(date as string) }),
      },
      include: { student: true },
    });

    res.json(attendance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const submitAttendance = async (req: AuthRequest, res: Response) => {
  try {
    const { classId, date, records } = req.body;

    const attendance = await Promise.all(
      records.map((record: { studentId: string; status: string }) =>
        prisma.attendance.upsert({
          where: {
            studentId_classId_date: {
              studentId: record.studentId,
              classId,
              date: new Date(date),
            },
          },
          update: { status: record.status as any },
          create: {
            studentId: record.studentId,
            classId,
            date: new Date(date),
            status: record.status as any,
          },
        })
      )
    );

    res.json(attendance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};