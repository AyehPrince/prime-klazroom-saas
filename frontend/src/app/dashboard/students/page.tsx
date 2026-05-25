"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import Sidebar from "@/components/layout/Sidebar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

interface Student {
  id: string;
  name: string;
  email: string;
  admissionNumber: string;
  gender: string | null;
  classId: string | null;
  class: { id: string; name: string; level: string; stage: number } | null;
  createdAt: string;
}

interface Class {
  id: string;
  name: string;
  level: string;
  stage: number;
}

export default function StudentsPage() {
  const queryClient = useQueryClient();
  const [editStudent, setEditStudent] = useState<Student | null>(null);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [search, setSearch] = useState("");
  const [filterClass, setFilterClass] = useState("all");
  const [filterGender, setFilterGender] = useState("all");
  const [sortBy, setSortBy] = useState("name");

  const { data: students, isLoading } = useQuery<Student[]>({
    queryKey: ["students"],
    queryFn: async () => {
      const res = await api.get("/students");
      return res.data;
    },
  });

  const { data: classes } = useQuery<Class[]>({
    queryKey: ["classes"],
    queryFn: async () => {
      const res = await api.get("/classes");
      return res.data;
    },
  });

  const assignMutation = useMutation({
    mutationFn: async ({ id, classId }: { id: string; classId: string }) => {
      await api.put(`/students/${id}`, { classId: classId === "none" ? null : classId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Class assigned successfully!");
      setEditStudent(null);
      setSelectedClassId("");
    },
    onError: () => {
      toast.error("Failed to assign class.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/students/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Student removed.");
    },
    onError: () => {
      toast.error("Failed to remove student.");
    },
  });

  const openEdit = (student: Student) => {
    setEditStudent(student);
    setSelectedClassId(student.classId || "none");
  };

  const filteredStudents = useMemo(() => {
    let result = students || [];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.admissionNumber?.toLowerCase().includes(q) ||
          s.email?.toLowerCase().includes(q)
      );
    }

    if (filterClass !== "all") {
      if (filterClass === "unassigned") {
        result = result.filter((s) => !s.classId);
      } else {
        result = result.filter((s) => s.classId === filterClass);
      }
    }

    if (filterGender !== "all") {
      result = result.filter((s) => s.gender === filterGender);
    }

    result = [...result].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "admission") return (a.admissionNumber || "").localeCompare(b.admissionNumber || "");
      if (sortBy === "date") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return 0;
    });

    return result;
  }, [students, search, filterClass, filterGender, sortBy]);

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="flex">
        <Sidebar active="/dashboard/students" />
        <main className="flex-1 p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">Students</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {filteredStudents.length} of {students?.length || 0} students
              </p>
            </div>
            <Link href="/dashboard/students/new">
              <Button>Register New Student</Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-6">
            <Input
              placeholder="Search by name, admission no..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="md:col-span-2"
            />
            <Select value={filterClass} onValueChange={setFilterClass}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by class" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Classes</SelectItem>
                <SelectItem value="unassigned">Unassigned</SelectItem>
                {classes?.map((cls) => (
                  <SelectItem key={cls.id} value={cls.id}>
                    {cls.level === "PRIMARY" ? "Class" : "JHS"} {cls.stage} — {cls.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterGender} onValueChange={setFilterGender}>
  <SelectTrigger>
    <SelectValue placeholder="Filter by gender" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="all">All Genders</SelectItem>
    <SelectItem value="MALE">Male</SelectItem>
    <SelectItem value="FEMALE">Female</SelectItem>
  </SelectContent>
</Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Sort by Name</SelectItem>
                <SelectItem value="admission">Sort by Admission No.</SelectItem>
                <SelectItem value="date">Sort by Date Added</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <p className="text-muted-foreground">Loading students...</p>
          ) : (
            <div className="bg-background border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Admission No.</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead>Gender</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        {search || filterClass !== "all" ? "No students match your search." : "No students yet. Register your first student!"}
                      </TableCell>
                    </TableRow>
                  )}
                  {filteredStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">
                        <a
                          href={`/dashboard/students/${student.id}`}
                          className="hover:underline text-primary"
                        >
                          {student.name}
                        </a>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {student.admissionNumber || "—"}
                      </TableCell>
                      <TableCell>
                        {student.class ? (
                          <Badge variant="secondary">
                            {student.class.level === "PRIMARY" ? "Class" : "JHS"} {student.class.stage}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">Unassigned</span>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {student.gender ? student.gender.charAt(0) + student.gender.slice(1).toLowerCase() : "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(student.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-3">
                          <button
                            onClick={() => openEdit(student)}
                            className="text-primary text-sm hover:underline"
                          >
                            {student.class ? "Change Class" : "Assign Class"}
                          </button>
                          <button
                            onClick={() => deleteMutation.mutate(student.id)}
                            className="text-red-500 text-sm hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </main>
      </div>

      <Dialog open={!!editStudent} onOpenChange={() => setEditStudent(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Class — {editStudent?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label>Select Class</Label>
              <Select value={selectedClassId} onValueChange={setSelectedClassId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Unassigned</SelectItem>
                  {classes?.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.level === "PRIMARY" ? "Class" : "JHS"} {cls.stage} — {cls.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              className="w-full"
              onClick={() =>
                assignMutation.mutate({
                  id: editStudent!.id,
                  classId: selectedClassId,
                })
              }
              disabled={assignMutation.isPending}
            >
              {assignMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}