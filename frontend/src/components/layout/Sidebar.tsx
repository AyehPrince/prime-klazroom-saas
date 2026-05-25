"use client";

import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

const navItems = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/students", label: "Students" },
  { href: "/dashboard/classes", label: "Classes" },
  { href: "/dashboard/terms", label: "Terms" },
  { href: "/dashboard/teachers", label: "Teachers" },
  { href: "/dashboard/settings", label: "Settings" },
];

export default function Sidebar({ active }: { active: string }) {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const { data: school } = useQuery({
    queryKey: ["school"],
    queryFn: async () => {
      const res = await api.get("/users/school");
      return res.data;
    },
    enabled: !!user,
  });

  return (
    <aside className="w-64 min-h-screen bg-background border-r flex flex-col">
      <div className="p-6 border-b">
        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Prime Klazroom</p>
        <h1 className="font-bold text-base leading-tight">{school?.name || "Loading..."}</h1>
        {user && (
          <div className="mt-3">
            <p className="text-sm font-medium">{user.name}</p>
            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
              {user.role}
            </span>
          </div>
        )}
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`block px-3 py-2 rounded-md text-sm transition-colors ${
              active === item.href
                ? "bg-primary/10 text-primary font-medium"
                : "hover:bg-muted"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t">
        <button
          onClick={() => {
            logout();
            router.replace("/login");
          }}
          className="w-full text-left px-3 py-2 rounded-md text-sm text-red-500 hover:bg-red-50 transition-colors"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}