"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import TeacherSidebar from "@/components/layout/TeacherSidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

function getGrade(percentage: number) {
  if (percentage >= 80) return { grade: "A", color: "default" };
  if (percentage >= 70) return { grade: "B", color: "secondary" };
  if (percentage >= 60) return { grade: "C", color: "secondary" };
  if (percentage >= 50) return { grade: "D", color: "outline" };
  return { grade: "F", color: "destructive" };
}

export default function TeacherStudentPage() {
  const { id } = useParams();
  const router = useRouter();

  const { data: student, isLoading } = useQuery({
    queryKey: ["student", id],
    queryFn: async () => {
      const res = await api.get(`/students/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  if (isLoading) return (
    <div className="min-h-screen bg-muted/40 flex">
      <TeacherSidebar active="/teacher" />
      <main className="flex-1 p-8">
        <p className="text-muted-foreground">Loading student...</p>
      </main>
    </div>
  );

  if (!student) return (
    <div className="min-h-screen bg-muted/40 flex">
      <TeacherSidebar active="/teacher" />
      <main className="flex-1 p-8">
        <p className="text-muted-foreground">Student not found.</p>
      </main>
    </div>
  );

  const attendanceRate = student.attendance.length === 0 ? 0 :
    Math.round((student.attendance.filter((a: any) => a.status === "PRESENT").length / student.attendance.length) * 100);

  const avgScore = student.grades.length === 0 ? 0 :
    Math.round(student.grades.reduce((sum: number, g: any) => sum + (g.score / g.assignment.maxScore) * 100, 0) / student.grades.length);

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="flex">
        <TeacherSidebar active="/teacher" />
        <main className="flex-1 p-8 space-y-6">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => router.back()}>← Back</Button>
            <div>
              <h2 className="text-2xl font-bold">{student.name}</h2>
              <p className="text-sm text-muted-foreground">{student.admissionNumber}</p>
            </div>
            {student.class && (
              <Badge>
                {student.class.level === "PRIMARY" ? "Class" : "JHS"} {student.class.stage}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-background border rounded-lg p-4">
              <p className="text-sm text-muted-foreground">Attendance Rate</p>
              <p className="text-3xl font-bold mt-1">{attendanceRate}%</p>
            </div>
            <div className="bg-background border rounded-lg p-4">
              <p className="text-sm text-muted-foreground">Assignments Done</p>
              <p className="text-3xl font-bold mt-1">{student.grades.length}</p>
            </div>
            <div className="bg-background border rounded-lg p-4">
              <p className="text-sm text-muted-foreground">Average Score</p>
              <p className="text-3xl font-bold mt-1">{avgScore > 0 ? `${avgScore}%` : "—"}</p>
            </div>
          </div>

          <div className="bg-background border rounded-lg p-6">
            <h3 className="font-semibold mb-4">Grades</h3>
            {student.grades.length === 0 ? (
              <p className="text-muted-foreground text-sm">No grades yet.</p>
            ) : (
              <div className="space-y-2">
                {student.grades.map((g: any) => {
                  const percentage = Math.round((g.score / g.assignment.maxScore) * 100);
                  const { grade, color } = getGrade(percentage);
                  return (
                    <div key={g.id} className="flex items-center justify-between p-3 border rounded-md text-sm">
                      <div>
                        <p className="font-medium">{g.assignment.title}</p>
                        <p className="text-muted-foreground">{g.assignment.type}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-muted-foreground">{g.score} / {g.assignment.maxScore}</span>
                        <Badge variant={color as any}>{grade} — {percentage}%</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-background border rounded-lg p-6">
            <h3 className="font-semibold mb-4">Recent Attendance</h3>
            {student.attendance.length === 0 ? (
              <p className="text-muted-foreground text-sm">No attendance records yet.</p>
            ) : (
              <div className="space-y-2">
                {student.attendance.slice(0, 10).map((a: any) => (
                  <div key={a.id} className="flex items-center justify-between p-3 border rounded-md text-sm">
                    <span>{new Date(a.date).toLocaleDateString()}</span>
                    <Badge
                      variant={a.status === "PRESENT" ? "default" : a.status === "ABSENT" ? "destructive" : "secondary"}
                    >
                      {a.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <Link href={`/teacher/students/${student.id}/report`}>
              <Button variant="outline">View Full Report Card</Button>
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}