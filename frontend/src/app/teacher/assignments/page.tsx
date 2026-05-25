"use client";

import { useState } from "react";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function TeacherAssignmentsPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState("");
  const [form, setForm] = useState({
    title: "",
    type: "",
    dueDate: "",
    maxScore: "",
    classId: "",
  });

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

  const createMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const res = await api.post("/assignments", {
        ...data,
        maxScore: parseFloat(data.maxScore),
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assignments"] });
      toast.success("Assignment created!");
      setOpen(false);
      setForm({ title: "", type: "", dueDate: "", maxScore: "", classId: "" });
    },
    onError: () => {
      toast.error("Failed to create assignment.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/assignments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assignments"] });
      toast.success("Assignment deleted.");
    },
    onError: () => {
      toast.error("Failed to delete assignment.");
    },
  });

  const typeColors: Record<string, string> = {
    EXAM: "destructive",
    EXERCISE: "secondary",
    QUIZ: "outline",
    HOMEWORK: "secondary",
  };

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="flex">
        <TeacherSidebar active="/teacher/assignments" />
        <main className="flex-1 p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Assignments</h2>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>Create Assignment</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Assignment</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                  <div className="space-y-2">
                    <Label>Class</Label>
                    <Select
                      value={form.classId}
                      onValueChange={(v) => setForm({ ...form, classId: v })}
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
                    <Label>Title</Label>
                    <Input
                      placeholder="e.g. Mid-term Mathematics Exam"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Type</Label>
                      <Select
                        value={form.type}
                        onValueChange={(v) => setForm({ ...form, type: v })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="EXAM">Exam</SelectItem>
                          <SelectItem value="EXERCISE">Exercise</SelectItem>
                          <SelectItem value="QUIZ">Quiz</SelectItem>
                          <SelectItem value="HOMEWORK">Homework</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Max Score</Label>
                      <Input
                        type="number"
                        placeholder="e.g. 100"
                        value={form.maxScore}
                        onChange={(e) => setForm({ ...form, maxScore: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Due Date</Label>
                    <Input
                      type="date"
                      value={form.dueDate}
                      onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    />
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => createMutation.mutate(form)}
                    disabled={
                      createMutation.isPending ||
                      !form.title ||
                      !form.type ||
                      !form.classId ||
                      !form.maxScore
                    }
                  >
                    {createMutation.isPending ? "Creating..." : "Create Assignment"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="mb-6">
            <Label className="mb-2 block">Filter by class</Label>
            <div className="flex gap-2 flex-wrap">
              {myClasses.map((cls: any) => (
                <button
                  key={cls.id}
                  onClick={() => setSelectedClass(cls.id)}
                  className={`px-3 py-1.5 rounded-md text-sm border transition-colors ${
                    selectedClass === cls.id
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background hover:bg-muted border-border"
                  }`}
                >
                  {cls.level === "PRIMARY" ? "Class" : "JHS"} {cls.stage} — {cls.name}
                </button>
              ))}
            </div>
          </div>

          {!selectedClass ? (
            <p className="text-muted-foreground text-sm">Select a class to view assignments.</p>
          ) : (
            <div className="bg-background border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Max Score</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!assignments || assignments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        No assignments yet for this class.
                      </TableCell>
                    </TableRow>
                  ) : (
                    assignments.map((a: any) => (
                      <TableRow key={a.id}>
                        <TableCell className="font-medium">{a.title}</TableCell>
                        <TableCell>
                          <Badge variant={typeColors[a.type] as any}>
                            {a.type}
                          </Badge>
                        </TableCell>
                        <TableCell>{a.maxScore}</TableCell>
                        <TableCell>{new Date(a.dueDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <button
                            onClick={() => deleteMutation.mutate(a.id)}
                            className="text-red-500 text-sm hover:underline"
                          >
                            Delete
                          </button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}