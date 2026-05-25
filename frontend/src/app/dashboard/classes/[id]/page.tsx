"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import Sidebar from "@/components/layout/Sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function ClassDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const { data: cls, isLoading } = useQuery({
    queryKey: ["class", id],
    queryFn: async () => {
      const res = await api.get(`/classes/${id}`);
      return res.data;
    },
  });

  const { data: assignments } = useQuery({
    queryKey: ["assignments", id],
    queryFn: async () => {
      const res = await api.get(`/assignments?classId=${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  const { data: grades } = useQuery({
    queryKey: ["grades", id],
    queryFn: async () => {
      const promises = assignments?.map((a: any) =>
        api.get(`/grades?assignmentId=${a.id}`)
      );
      const results = await Promise.all(promises || []);
      return results.flatMap((r: any) => r.data);
    },
    enabled: !!assignments && assignments.length > 0,
  });

  if (isLoading) return (
    <div className="min-h-screen bg-muted/40 flex">
      <Sidebar active="/dashboard/classes" />
      <main className="flex-1 p-8">
        <p className="text-muted-foreground">Loading class...</p>
      </main>
    </div>
  );

  if (!cls) return (
    <div className="min-h-screen bg-muted/40 flex">
      <Sidebar active="/dashboard/classes" />
      <main className="flex-1 p-8">
        <p className="text-muted-foreground">Class not found.</p>
      </main>
    </div>
  );

  const students = cls.students || [];

  const studentPerformance = students.map((student: any) => {
    const studentGrades = grades?.filter((g: any) => g.studentId === student.id) || [];
    const average = studentGrades.length === 0 ? 0 :
      Math.round(
        studentGrades.reduce((sum: number, g: any) => sum + (g.score / g.assignment.maxScore) * 100, 0) /
        studentGrades.length
      );
    return { name: student.name, average };
  });

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="flex">
        <Sidebar active="/dashboard/classes" />
        <main className="flex-1 p-8 space-y-6">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => router.back()}>← Back</Button>
            <div>
              <h2 className="text-2xl font-bold">
                {cls.level === "PRIMARY" ? "Class" : "JHS"} {cls.stage} — {cls.name}
              </h2>
              <p className="text-sm text-muted-foreground">
                Teacher: {cls.teacher?.name} · Term: {cls.term?.name}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-background border rounded-lg p-4">
              <p className="text-sm text-muted-foreground">Total Students</p>
              <p className="text-3xl font-bold mt-1">{students.length}</p>
            </div>
            <div className="bg-background border rounded-lg p-4">
              <p className="text-sm text-muted-foreground">Assignments</p>
              <p className="text-3xl font-bold mt-1">{assignments?.length || 0}</p>
            </div>
            <div className="bg-background border rounded-lg p-4">
              <p className="text-sm text-muted-foreground">Class Average</p>
              <p className="text-3xl font-bold mt-1">
                {studentPerformance.length === 0 ? "—" :
                  Math.round(studentPerformance.reduce((sum: number, s: any) => sum + s.average, 0) / studentPerformance.length)}%
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-background border rounded-lg p-6">
              <h3 className="font-semibold mb-4">Students</h3>
              {students.length === 0 ? (
                <p className="text-muted-foreground text-sm">No students in this class yet.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Admission No.</TableHead>
                      <TableHead>Average</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student: any) => {
                      const perf = studentPerformance.find((s: any) => s.name === student.name);
                      return (
                        <TableRow key={student.id}>
                          <TableCell>
                            <a
                              href={`/dashboard/students/${student.id}`}
                              className="hover:underline text-primary font-medium"
                            >
                              {student.name}
                            </a>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {student.admissionNumber || "—"}
                          </TableCell>
                          <TableCell>
                            {perf?.average > 0 ? `${perf.average}%` : "—"}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </div>

            <div className="bg-background border rounded-lg p-6">
              <h3 className="font-semibold mb-4">Assignments</h3>
              {!assignments || assignments.length === 0 ? (
                <p className="text-muted-foreground text-sm">No assignments yet.</p>
              ) : (
                <div className="space-y-2">
                  {assignments.map((a: any) => (
                    <div key={a.id} className="flex items-center justify-between p-3 border rounded-md text-sm">
                      <div>
                        <p className="font-medium">{a.title}</p>
                        <p className="text-muted-foreground">{new Date(a.dueDate).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{a.type}</Badge>
                        <span className="text-muted-foreground">{a.maxScore} pts</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {studentPerformance.some((s: any) => s.average > 0) && (
            <div className="bg-background border rounded-lg p-6">
              <h3 className="font-semibold mb-4">Student Performance</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={studentPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="average" fill="#6B2D5E" name="Average (%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}