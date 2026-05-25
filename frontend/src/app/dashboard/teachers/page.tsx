"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";
import Sidebar from "@/components/layout/Sidebar";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Teacher {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  classes: { id: string; name: string; level: string; stage: number }[];
}

export default function TeachersPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [resetTeacher, setResetTeacher] = useState<Teacher | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const { data: teachers, isLoading } = useQuery<Teacher[]>({
    queryKey: ["all-teachers"],
    queryFn: async () => {
      const res = await api.get("/users/teachers?full=true");
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const res = await api.post("/users/teachers", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-teachers"] });
      toast.success("Teacher account created!");
      setOpen(false);
      setForm({ name: "", email: "", password: "" });
    },
    onError: () => {
      toast.error("Failed to create teacher account.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-teachers"] });
      toast.success("Teacher removed.");
    },
    onError: () => {
      toast.error("Failed to remove teacher.");
    },
  });

  const resetMutation = useMutation({
    mutationFn: async ({ id, password }: { id: string; password: string }) => {
      await api.put(`/users/${id}/reset-password`, { password });
    },
    onSuccess: () => {
      toast.success("Password reset successfully!");
      setResetTeacher(null);
      setNewPassword("");
    },
    onError: () => {
      toast.error("Failed to reset password.");
    },
  });

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="flex">
        <Sidebar active="/dashboard/teachers" />
        <main className="flex-1 p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Teachers</h2>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>Add Teacher</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Teacher</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input
                      placeholder="e.g. Mr. Kwame Asante"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      placeholder="teacher@school.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Password</Label>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                    />
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => createMutation.mutate(form)}
                    disabled={createMutation.isPending || !form.name || !form.email || !form.password}
                  >
                    {createMutation.isPending ? "Creating..." : "Create Teacher Account"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {isLoading ? (
            <p className="text-muted-foreground">Loading teachers...</p>
          ) : (
            <div className="bg-background border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Assigned Classes</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!teachers || teachers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        No teachers yet. Add your first teacher!
                      </TableCell>
                    </TableRow>
                  ) : (
                    teachers.map((teacher) => (
                      <TableRow key={teacher.id}>
                        <TableCell className="font-medium">{teacher.name}</TableCell>
                        <TableCell className="text-muted-foreground">{teacher.email}</TableCell>
                        <TableCell>
                          {teacher.classes?.length === 0 ? (
                            <span className="text-muted-foreground text-sm">No classes</span>
                          ) : (
                            <div className="flex gap-1 flex-wrap">
                              {teacher.classes?.map((cls) => (
                                <Badge key={cls.id} variant="secondary">
                                  {cls.level === "PRIMARY" ? "Class" : "JHS"} {cls.stage}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(teacher.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-3">
                            <button
                              onClick={() => setResetTeacher(teacher)}
                              className="text-primary text-sm hover:underline"
                            >
                              Reset Password
                            </button>
                            <button
                              onClick={() => deleteMutation.mutate(teacher.id)}
                              className="text-red-500 text-sm hover:underline"
                            >
                              Remove
                            </button>
                          </div>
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

      <Dialog
        open={!!resetTeacher}
        onOpenChange={() => {
          setResetTeacher(null);
          setNewPassword("");
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Password — {resetTeacher?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <p className="text-sm text-muted-foreground">
              Set a new password for {resetTeacher?.name}. Share it with them directly.
            </p>
            <div className="space-y-2">
              <Label>New Password</Label>
              <Input
                type="password"
                placeholder="Min. 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <Button
              className="w-full"
              onClick={() =>
                resetMutation.mutate({
                  id: resetTeacher!.id,
                  password: newPassword,
                })
              }
              disabled={resetMutation.isPending || newPassword.length < 6}
            >
              {resetMutation.isPending ? "Resetting..." : "Reset Password"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}