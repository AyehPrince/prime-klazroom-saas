"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import TeacherSidebar from "@/components/layout/TeacherSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function TeacherGradesPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedAssignment, setSelectedAssignment] = useState("");
  const [scores, setScores] = useState<Record<string, string>>({});

  const { data: classes } = useQuery({
    queryKey: ["teacher-classes"],
    queryFn: async () => {
      const res = await api.get("/classes");
      return res.data;
    },
  });

  const myClasses = classes?.filter((c: any) => c.teacherId === user?.id) || [];

  const { data: assignments } = useQuery({
    queryKey: ["assignments", selectedClass],
    queryFn: async () => {
      const res = await api.get(`/assignments?classId=${selectedClass}`);
      return res.data;
    },
    enabled: !!selectedClass,
  });

  const { data: classDetails } = useQuery({
    queryKey: ["class-details", selectedClass],
    queryFn: async () => {
      const res = await api.get(`/classes/${selectedClass}`);
      return res.data;
    },
    enabled: !!selectedClass,
  });

  const { data: existingGrades } = useQuery({
    queryKey: ["grades", selectedAssignment],
    queryFn: async () => {
      const res = await api.get(`/grades?assignmentId=${selectedAssignment}`);
      return res.data;
    },
    enabled: !!selectedAssignment,
  });

  useEffect(() => {
    if (existingGrades && existingGrades.length > 0) {
      const gradeMap: Record<string, string> = {};
      existingGrades.forEach((g: any) => {
        gradeMap[g.studentId] = String(g.score);
      });
      setScores(gradeMap);
    } else {
      setScores({});
    }
  }, [existingGrades]);

  const submitMutation = useMutation({
    mutationFn: async () => {
      const promises = Object.entries(scores).map(([studentId, score]) =>
        api.post("/grades", {
          studentId,
          assignmentId: selectedAssignment,
          score: parseFloat(score),
        })
      );
      await Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["grades"] });
      toast.success("Grades saved successfully!");
    },
    onError: () => {
      toast.error("Failed to save grades.");
    },
  });

  const selectedAssignmentData = assignments?.find((a: any) => a.id === selectedAssignment);
  const students = classDetails?.students || [];

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="flex">
        <TeacherSidebar active="/teacher/grades" />
        <main className="flex-1 p-8">
          <h2 className="text-2xl font-bold mb-6">Enter Grades</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="space-y-2">
              <Label>Select Class</Label>
              <Select
                value={selectedClass}
                onValueChange={(v) => {
                  setSelectedClass(v);
                  setSelectedAssignment("");
                  setScores({});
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
              <Label>Select Assignment</Label>
              <Select
                value={selectedAssignment}
                onValueChange={(v) => {
                  setSelectedAssignment(v);
                  setScores({});
                }}
                disabled={!selectedClass}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select an assignment" />
                </SelectTrigger>
                <SelectContent>
                  {assignments?.map((a: any) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.title} ({a.type})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedAssignmentData && (
            <div className="bg-background border rounded-lg p-4 mb-6 flex items-center gap-4">
              <div>
                <p className="font-medium">{selectedAssignmentData.title}</p>
                <p className="text-sm text-muted-foreground">Max Score: {selectedAssignmentData.maxScore}</p>
              </div>
              <Badge variant="secondary">{selectedAssignmentData.type}</Badge>
            </div>
          )}

          {selectedAssignment && students.length === 0 && (
            <p className="text-muted-foreground text-sm">No students in this class yet.</p>
          )}

          {selectedAssignment && students.length > 0 && (
            <div className="space-y-4">
              <div className="bg-background border rounded-lg overflow-hidden">
                <div className="grid grid-cols-3 gap-4 p-4 border-b bg-muted/50 text-sm font-medium">
                  <span>Student Name</span>
                  <span>Admission No.</span>
                  <span>Score / {selectedAssignmentData?.maxScore}</span>
                </div>
                {students.map((student: any) => (
                  <div key={student.id} className="grid grid-cols-3 gap-4 p-4 border-b last:border-0 items-center">
                    <span className="font-medium text-sm">{student.name}</span>
                    <span className="text-sm text-muted-foreground">{student.admissionNumber || "—"}</span>
                    <Input
                      type="number"
                      min="0"
                      max={selectedAssignmentData?.maxScore}
                      placeholder="—"
                      value={scores[student.id] || ""}
                      onChange={(e) =>
                        setScores((prev) => ({ ...prev, [student.id]: e.target.value }))
                      }
                      className="w-24"
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <Button
                  onClick={() => submitMutation.mutate()}
                  disabled={submitMutation.isPending || Object.keys(scores).length === 0}
                >
                  {submitMutation.isPending ? "Saving..." : "Save Grades"}
                </Button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}