"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import Sidebar from "@/components/layout/Sidebar";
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

interface Class {
  id: string;
  name: string;
  level: string;
  stage: number;
  teacher: { id: string; name: string; email: string };
  term: { id: string; name: string };
  students: { id: string }[];
  createdAt: string;
}

interface Teacher {
  id: string;
  name: string;
  email: string;
}

interface Term {
  id: string;
  name: string;
}

export default function ClassesPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    level: "",
    stage: "",
    teacherId: "",
    termId: "",
  });

  const { data: classes, isLoading } = useQuery<Class[]>({
    queryKey: ["classes"],
    queryFn: async () => {
      const res = await api.get("/classes");
      return res.data;
    },
  });

  const { data: teachers } = useQuery<Teacher[]>({
    queryKey: ["teachers"],
    queryFn: async () => {
      const res = await api.get("/users/teachers");
      return res.data;
    },
  });

  const { data: terms } = useQuery<Term[]>({
    queryKey: ["terms"],
    queryFn: async () => {
      const res = await api.get("/terms");
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const res = await api.post("/classes", {
        ...data,
        stage: parseInt(data.stage),
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classes"] });
      toast.success("Class created successfully!");
      setOpen(false);
      setForm({ name: "", level: "", stage: "", teacherId: "", termId: "" });
    },
    onError: () => {
      toast.error("Failed to create class.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/classes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classes"] });
      toast.success("Class deleted.");
    },
    onError: () => {
      toast.error("Failed to delete class.");
    },
  });

  const primaryClasses = classes?.filter((c) => c.level === "PRIMARY") || [];
  const jhsClasses = classes?.filter((c) => c.level === "JHS") || [];

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="flex">
        <Sidebar active="/dashboard/classes" />

        <main className="flex-1 p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Classes</h2>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>Create Class</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Class</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                  <div className="space-y-2">
                    <Label>Class Name</Label>
                    <Input
                      placeholder="e.g. Class 1A"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Level</Label>
                      <Select
                        value={form.level}
                        onValueChange={(v) => setForm({ ...form, level: v, stage: "" })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PRIMARY">Primary</SelectItem>
                          <SelectItem value="JHS">JHS</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Stage</Label>
                      <Select
                        value={form.stage}
                        onValueChange={(v) => setForm({ ...form, stage: v })}
                        disabled={!form.level}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select stage" />
                        </SelectTrigger>
                        <SelectContent>
                          {form.level === "PRIMARY" &&
                            [1, 2, 3, 4, 5, 6].map((s) => (
                              <SelectItem key={s} value={String(s)}>
                                Class {s}
                              </SelectItem>
                            ))}
                          {form.level === "JHS" &&
                            [1, 2, 3].map((s) => (
                              <SelectItem key={s} value={String(s)}>
                                JHS {s}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Teacher</Label>
                    <Select
                      value={form.teacherId}
                      onValueChange={(v) => setForm({ ...form, teacherId: v })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Assign a teacher" />
                      </SelectTrigger>
                      <SelectContent>
                        {teachers?.map((t) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Term</Label>
                    <Select
                      value={form.termId}
                      onValueChange={(v) => setForm({ ...form, termId: v })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a term" />
                      </SelectTrigger>
                      <SelectContent>
                        {terms?.map((t) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => createMutation.mutate(form)}
                    disabled={
                      createMutation.isPending ||
                      !form.name ||
                      !form.level ||
                      !form.stage ||
                      !form.teacherId ||
                      !form.termId
                    }
                  >
                    {createMutation.isPending ? "Creating..." : "Create Class"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {isLoading ? (
            <p className="text-muted-foreground">Loading classes...</p>
          ) : (
            <div className="space-y-8">
              <div>
                <h3 className="font-semibold text-lg mb-3">Primary School</h3>
                {primaryClasses.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No primary classes yet.</p>
                ) : (
                  <div className="bg-background border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Class</TableHead>
                          <TableHead>Teacher</TableHead>
                          <TableHead>Term</TableHead>
                          <TableHead>Students</TableHead>
                          <TableHead></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {primaryClasses.map((cls) => (
                          <TableRow key={cls.id}>
                            <TableCell className="font-medium">
                              <a href={`/dashboard/classes/${cls.id}`} className="hover:underline text-primary flex items-center gap-2">
                                <Badge variant="secondary">Class {cls.stage}</Badge>
                                <span>{cls.name}</span>
                              </a>
                            </TableCell>
                            <TableCell>{cls.teacher?.name || "—"}</TableCell>
                            <TableCell>{cls.term?.name || "—"}</TableCell>
                            <TableCell>{cls.students?.length || 0}</TableCell>
                            <TableCell>
                              <button
                                onClick={() => deleteMutation.mutate(cls.id)}
                                className="text-red-500 text-sm hover:underline"
                              >
                                Delete
                              </button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-3">Junior High School</h3>
                {jhsClasses.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No JHS classes yet.</p>
                ) : (
                  <div className="bg-background border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Class</TableHead>
                          <TableHead>Teacher</TableHead>
                          <TableHead>Term</TableHead>
                          <TableHead>Students</TableHead>
                          <TableHead></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {jhsClasses.map((cls) => (
                          <TableRow key={cls.id}>
                            <TableCell className="font-medium">
                              <a href={`/dashboard/classes/${cls.id}`} className="hover:underline text-primary flex items-center gap-2">
                                <Badge variant="secondary">JHS {cls.stage}</Badge>
                                <span>{cls.name}</span>
                              </a>
                            </TableCell>
                            <TableCell>{cls.teacher?.name || "—"}</TableCell>
                            <TableCell>{cls.term?.name || "—"}</TableCell>
                            <TableCell>{cls.students?.length || 0}</TableCell>
                            <TableCell>
                              <button
                                onClick={() => deleteMutation.mutate(cls.id)}
                                className="text-red-500 text-sm hover:underline"
                              >
                                Delete
                              </button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}