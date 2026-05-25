"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

type Role = "ADMIN" | "TEACHER";

export default function AuthGuard({
  children,
  role,
}: {
  children: React.ReactNode;
  role: Role;
}) {
  const router = useRouter();
  const { user, token } = useAuthStore();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const timeout = setTimeout(() => {
      if (!token || !user) {
        router.replace("/login");
      } else if (user.role !== role) {
        router.replace(
          user.role === "ADMIN" ? "/dashboard" : "/teacher"
        );
      } else {
        setCheckingAuth(false);
      }
    }, 0);

    return () => clearTimeout(timeout);
  }, [token, user, role, router]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">
          Checking permissions...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}