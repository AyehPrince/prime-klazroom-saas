"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import Sidebar from "@/components/layout/Sidebar";
import api from "@/lib/api";
import AuthGuard from "@/components/AuthGuard";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

type ClassType = {
  id: string;
  level: string;
  stage: string;
  name: string;
  teacher?: {
    name?: string;
  };
  students?: unknown[];
};

function StatCard({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="bg-background border rounded-lg p-6">
      <p className="text-sm text-muted-foreground">{title}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { user, token } = useAuthStore();
  



  const { data: stats, isLoading: statsLoading, error:statsError, } = useQuery({
    queryKey: ["stats"],
    queryFn: async () => {
      const res = await api.get("/stats");
      return res.data;
    },
    enabled: !!token 
  });

  const { data: classes, isLoading: classesLoading, error:classesError, } = useQuery({
    queryKey: ["classes"],
    queryFn: async () => {
      const res = await api.get("/classes");
      return res.data;
    },
    enabled: !!token 
  });

  const { data: performance, isLoading: performanceLoading, error:performanceError, } = useQuery({
    queryKey: ["performance"],
    queryFn: async () => {
      const res = await api.get("/stats/performance");
      return res.data;
    },
    enabled: !!token 
  });



  if (!user) return null;

  if (statsLoading || classesLoading || performanceLoading) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-muted-foreground">Loading dashboard...</p>
    </div>
  );
  }

  if (statsError || classesError || performanceError) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-red-500">
        Failed to load dashboard data.
      </p>
    </div>
  );
  }

  const primaryClasses = classes?.filter((c: ClassType) => c.level === "PRIMARY") || [];
  const jhsClasses = classes?.filter((c: ClassType) => c.level === "JHS") || [];
  
  
  return (
    <div className="min-h-screen bg-muted/40">
      <div className="flex">
        <Sidebar active="/dashboard" />
        <main className="flex-1 p-8 space-y-8">
          <div>
            <h2 className="text-2xl font-bold mb-6">Welcome back, {user.name}!</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard title="Total Students" value={stats?.totalStudents ?? "—"} />
              <StatCard title="Total Classes" value={stats?.totalClasses ?? "—"} />
              <StatCard title="Total Teachers" value={stats?.totalTeachers ?? "—"} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-background border rounded-lg p-6">
              <h3 className="font-semibold mb-4">Primary Classes</h3>
              {primaryClasses.length === 0 ? (
                <p className="text-muted-foreground text-sm">No primary classes yet.</p>
              ) : (
                <div className="space-y-2">
                  {primaryClasses.map((cls: ClassType) => (
                    <Link
  key={cls.id}
  href={`/dashboard/classes/${cls.id}`}
                      className="flex items-center justify-between p-3 rounded-md hover:bg-muted transition-colors"
                    >
                      <div>
                        <p className="font-medium text-sm">Class {cls.stage} — {cls.name}</p>
                        <p className="text-xs text-muted-foreground">{cls.teacher?.name}</p>
                      </div>
                      <span className="text-sm text-muted-foreground">{cls.students?.length} students</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-background border rounded-lg p-6">
              <h3 className="font-semibold mb-4">JHS Classes</h3>
              {jhsClasses.length === 0 ? (
                <p className="text-muted-foreground text-sm">No JHS classes yet.</p>
              ) : (
                <div className="space-y-2">
                  {jhsClasses.map((cls: ClassType) => (
                    <Link
                      key={cls.id}
                      href={`/dashboard/classes/${cls.id}`}
                      className="flex items-center justify-between p-3 rounded-md hover:bg-muted transition-colors"
                    >
                      <div>
                        <p className="font-medium text-sm">JHS {cls.stage} — {cls.name}</p>
                        <p className="text-xs text-muted-foreground">{cls.teacher?.name}</p>
                      </div>
                      <span className="text-sm text-muted-foreground">{cls.students?.length} students</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-background border rounded-lg p-6">
            <h3 className="font-semibold mb-4">Class Performance</h3>
            {!performance || performance.length === 0 ? (
              <p className="text-muted-foreground text-sm">No performance data yet. Grades need to be entered by teachers first.</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={performance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="className" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="average" fill="#6B2D5E" name="Average Score (%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}