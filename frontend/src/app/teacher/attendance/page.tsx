"use client";

import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import TeacherSidebar from "@/components/layout/TeacherSidebar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUS_OPTIONS = ["PRESENT", "ABSENT", "LATE"];

const statusColors: Record<string, string> = {
  PRESENT: "bg-green-100 text-green-800 border-green-200",
  ABSENT: "bg-red-100 text-red-800 border-red-200",
  LATE: "bg-amber-100 text-amber-800 border-amber-200",
};

export default function TeacherAttendancePage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [selectedClass, setSelectedClass] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendance, setAttendance] = useState<Record<string, string>>({});

  const { data: classes } = useQuery({
    queryKey: ["teacher-classes"],
    queryFn: async () => {
      const res = await api.get("/classes");
      return res.data;
    },
  });

  const myClasses = classes?.filter((c: any) => c.teacherId === user?.id) || [];

  const { data: classDetails } = useQuery({
    queryKey: ["class-details", selectedClass],
    queryFn: async () => {
      const res = await api.get(`/classes/${selectedClass}`);
      return res.data;
    },
    enabled: !!selectedClass,
  });

  const { data: existingAttendance } = useQuery({
    queryKey: ["attendance", selectedClass, date],
    queryFn: async () => {
      const res = await api.get(`/attendance?classId=${selectedClass}&date=${date}`);
      return res.data;
    },
    enabled: !!selectedClass && !!date,
  });

  const students = classDetails?.students || [];

  const attendanceMap = useMemo(() => {
    if (existingAttendance && existingAttendance.length > 0) {
      const map: Record<string, string> = {};
      existingAttendance.forEach((a: any) => {
        map[a.studentId] = a.status;
      });
      return map;
    }
    const initial: Record<string, string> = {};
    students.forEach((s: any) => {
      initial[s.id] = "PRESENT";
    });
    return initial;
  }, [existingAttendance, students]);

  useEffect(() => {
    setAttendance(attendanceMap);
  }, [JSON.stringify(attendanceMap)]);

  const submitMutation = useMutation({
    mutationFn: async () => {
      const records = Object.entries(attendance).map(([studentId, status]) => ({
        studentId,
        status,
      }));
      await api.post("/attendance", {
        classId: selectedClass,
        date,
        records,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      toast.success("Attendance saved!");
    },
    onError: () => {
      toast.error("Failed to save attendance.");
    },
  });

  const presentCount = Object.values(attendance).filter((s) => s === "PRESENT").length;
  const absentCount = Object.values(attendance).filter((s) => s === "ABSENT").length;
  const lateCount = Object.values(attendance).filter((s) => s === "LATE").length;

  const markAll = (status: string) => {
    const updated: Record<string, string> = {};
    students.forEach((s: any) => {
      updated[s.id] = status;
    });
    setAttendance(updated);
  };

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="flex">
        <TeacherSidebar active="/teacher/attendance" />
        <main className="flex-1 p-8">
          <h2 className="text-2xl font-bold mb-6">Attendance</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="space-y-2">
              <Label>Select Class</Label>
              <Select
                value={selectedClass}
                onValueChange={(v) => {
                  setSelectedClass(v);
                  setAttendance({});
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a class" />
                </SelectTrigger>
                <SelectContent>
                  {myClasses.map((cls: any) => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.level === "PRIMARY" ? "Class" : "JHS"} {cls.stage} — {cls.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          {selectedClass && students.length > 0 && (
            <>
              <div className="flex items-center gap-4 mb-4">
                <div className="flex gap-3 text-sm">
                  <span className="text-green-700 font-medium">Present: {presentCount}</span>
                  <span className="text-red-700 font-medium">Absent: {absentCount}</span>
                  <span className="text-amber-700 font-medium">Late: {lateCount}</span>
                </div>
                <div className="flex gap-2 ml-auto">
                  <button
                    onClick={() => markAll("PRESENT")}
                    className="text-xs px-3 py-1.5 rounded border bg-green-50 text-green-700 border-green-200 hover:bg-green-100 transition-colors"
                  >
                    Mark All Present
                  </button>
                  <button
                    onClick={() => markAll("ABSENT")}
                    className="text-xs px-3 py-1.5 rounded border bg-red-50 text-red-700 border-red-200 hover:bg-red-100 transition-colors"
                  >
                    Mark All Absent
                  </button>
                </div>
              </div>

              <div className="bg-background border rounded-lg overflow-hidden mb-4">
                <div className="grid grid-cols-3 gap-4 p-4 border-b bg-muted/50 text-sm font-medium">
                  <span>Student Name</span>
                  <span>Admission No.</span>
                  <span>Status</span>
                </div>
                {students.map((student: any) => (
                  <div key={student.id} className="grid grid-cols-3 gap-4 p-4 border-b last:border-0 items-center">
                    <span className="font-medium text-sm">{student.name}</span>
                    <span className="text-sm text-muted-foreground">{student.admissionNumber || "—"}</span>
                    <div className="flex gap-2">
                      {STATUS_OPTIONS.map((status) => (
                        <button
                          key={status}
                          onClick={() => setAttendance((prev) => ({ ...prev, [student.id]: status }))}
                          className={`text-xs px-2 py-1 rounded border transition-colors ${
                            attendance[student.id] === status
                              ? statusColors[status]
                              : "bg-background text-muted-foreground border-border hover:bg-muted"
                          }`}
                        >
                          {status === "PRESENT" ? "P" : status === "ABSENT" ? "A" : "L"}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <Button
                  onClick={() => submitMutation.mutate()}
                  disabled={submitMutation.isPending}
                >
                  {submitMutation.isPending ? "Saving..." : "Save Attendance"}
                </Button>
              </div>
            </>
          )}

          {selectedClass && students.length === 0 && (
            <p className="text-muted-foreground text-sm">No students in this class yet.</p>
          )}

          {!selectedClass && (
            <p className="text-muted-foreground text-sm">Select a class to mark attendance.</p>
          )}
        </main>
      </div>
    </div>
  );
}