"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import TeacherSidebar from "@/components/layout/TeacherSidebar";
import Link from "next/link";

function StatCard({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="bg-background border rounded-lg p-6">
      <p className="text-sm text-muted-foreground">{title}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}

export default function TeacherDashboard() {
  const { user } = useAuthStore();

  const { data: classes } = useQuery({
    queryKey: ["teacher-classes"],
    queryFn: async () => {
      const res = await api.get("/classes");
      return res.data;
    },
    enabled: !!user,
  });

  if (!user) return null;

  const myClasses = classes?.filter((c: any) => c.teacherId === user.id) || [];

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="flex">
        <TeacherSidebar active="/teacher" />
        <main className="flex-1 p-8 space-y-8">
          <div>
            <h2 className="text-2xl font-bold mb-6">Welcome, {user.name}!</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <StatCard title="My Classes" value={myClasses.length} />
              <StatCard
                title="Total Students"
                value={myClasses.reduce((sum: number, c: any) => sum + (c.students?.length || 0), 0)}
              />
            </div>
          </div>

          <div className="bg-background border rounded-lg p-6">
            <h3 className="font-semibold mb-4">My Classes</h3>
            {myClasses.length === 0 ? (
              <p className="text-muted-foreground text-sm">No classes assigned yet.</p>
            ) : (
              <div className="space-y-2">
                {myClasses.map((cls: any) => (
                  <Link
                    key={cls.id}
                    href={`/teacher/classes/${cls.id}`}
                    className="flex items-center justify-between p-3 rounded-md border hover:bg-muted transition-colors"
                  >
                    <div>
                      <p className="font-medium text-sm">
                        {cls.level === "PRIMARY" ? "Class" : "JHS"} {cls.stage} — {cls.name}
                      </p>
                      <p className="text-xs text-muted-foreground">{cls.term?.name}</p>
                    </div>
                    <span className="text-sm text-muted-foreground">{cls.students?.length} students</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}