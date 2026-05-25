"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import Sidebar from "@/components/layout/Sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function StudentProfilePage() {
  const { id } = useParams();
  const router = useRouter();

  const { data: student, isLoading } = useQuery({
    queryKey: ["student", id],
    queryFn: async () => {
      const res = await api.get(`/students/${id}`);
      return res.data;
    },
  });

  if (isLoading) return (
    <div className="min-h-screen bg-muted/40 flex">
      <Sidebar active="/dashboard/students" />
      <main className="flex-1 p-8">
        <p className="text-muted-foreground">Loading student profile...</p>
      </main>
    </div>
  );

  if (!student) return (
    <div className="min-h-screen bg-muted/40 flex">
      <Sidebar active="/dashboard/students" />
      <main className="flex-1 p-8">
        <p className="text-muted-foreground">Student not found.</p>
      </main>
    </div>
  );

  const attendanceRate = student.attendance.length === 0 ? 0 :
    Math.round((student.attendance.filter((a: any) => a.status === "PRESENT").length / student.attendance.length) * 100);

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="flex">
        <Sidebar active="/dashboard/students" />
        <main className="flex-1 p-8 space-y-6">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => router.back()}>← Back</Button>
            <Button onClick={() => router.push(`/dashboard/students/${student.id}/report`)}>
                View Report Card
            </Button>
            <h2 className="text-2xl font-bold">{student.name}</h2>
            <Badge variant="secondary">{student.admissionNumber}</Badge>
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
              <p className="text-sm text-muted-foreground">Assignments</p>
              <p className="text-3xl font-bold mt-1">{student.grades.length}</p>
            </div>
            <div className="bg-background border rounded-lg p-4">
              <p className="text-sm text-muted-foreground">Average Score</p>
              <p className="text-3xl font-bold mt-1">
                {student.grades.length === 0 ? "—" :
                  Math.round(student.grades.reduce((sum: number, g: any) => sum + g.score, 0) / student.grades.length)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-background border rounded-lg p-6 space-y-3">
              <h3 className="font-semibold">Personal Information</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Gender</span>
                  <span>{student.gender || "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date of Birth</span>
                  <span>{student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phone</span>
                  <span>{student.phone || "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Address</span>
                  <span>{student.address || "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Blood Group</span>
                  <span>{student.bloodGroup || "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Health Insurance</span>
                  <span>{student.healthInsurance || "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Allergies</span>
                  <span>{student.allergies || "None"}</span>
                </div>
              </div>
            </div>

            <div className="bg-background border rounded-lg p-6 space-y-3">
              <h3 className="font-semibold">Guardians</h3>
              {student.guardians.length === 0 ? (
                <p className="text-muted-foreground text-sm">No guardians on record.</p>
              ) : (
                <div className="space-y-4">
                  {student.guardians.map((g: any) => (
                    <div key={g.id} className="space-y-1 text-sm border-b pb-3 last:border-0">
                      <p className="font-medium">{g.name} <span className="text-muted-foreground font-normal">({g.relationship})</span></p>
                      <p className="text-muted-foreground">{g.phone}</p>
                      {g.phoneAlt && <p className="text-muted-foreground">{g.phoneAlt}</p>}
                      {g.email && <p className="text-muted-foreground">{g.email}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-background border rounded-lg p-6">
            <h3 className="font-semibold mb-4">Grades</h3>
            {student.grades.length === 0 ? (
              <p className="text-muted-foreground text-sm">No grades yet.</p>
            ) : (
              <div className="space-y-2">
                {student.grades.map((g: any) => (
                  <div key={g.id} className="flex items-center justify-between p-3 border rounded-md text-sm">
                    <div>
                      <p className="font-medium">{g.assignment.title}</p>
                      <p className="text-muted-foreground">{g.assignment.type}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{g.score} / {g.assignment.maxScore}</p>
                      <p className="text-muted-foreground">{Math.round((g.score / g.assignment.maxScore) * 100)}%</p>
                    </div>
                  </div>
                ))}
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
        </main>
      </div>
    </div>
  );
}