"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { token, user } = useAuthStore();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const timeout = setTimeout(() => {
      const stored = localStorage.getItem("auth-storage");

      if (!stored || !token) {
        router.replace("/login");
        return;
      }

      if (user && user.role !== "ADMIN") {
        router.replace("/teacher");
        return;
      }

      setCheckingAuth(false);
    }, 50);

    return () => clearTimeout(timeout);
  }, [token, user, router]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return <>{children}</>;
}