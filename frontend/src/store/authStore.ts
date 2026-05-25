"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "TEACHER";
  tenantId: string;
}

interface AuthStore {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setAuth: (user, token) => {
  document.cookie = `auth-token=${token}; path=/`;
  document.cookie = `user-role=${user.role}; path=/`;

  set({
    user,
    token,
  });
},
logout: () => {
  localStorage.removeItem("auth-storage");

    document.cookie =
      "auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    document.cookie =
      "user-role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";

  set({
    user: null,
    token: null,
  });
},
    }),
    {
      name: "auth-storage",
    }
  )
);