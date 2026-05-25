"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";
import Sidebar from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/store/authStore";

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const resetMutation = useMutation({
    mutationFn: async (data: typeof passwordForm) => {
      await api.put("/users/me/password", data);
    },
    onSuccess: () => {
      toast.success("Password updated successfully!");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    },
    onError: () => {
      toast.error("Failed to update password. Check your current password.");
    },
  });

  const handleSubmit = () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New passwords don't match.");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    resetMutation.mutate(passwordForm);
  };

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="flex">
        <Sidebar active="/dashboard/settings" />
        <main className="flex-1 p-8">
          <h2 className="text-2xl font-bold mb-6">Settings</h2>

          <div className="max-w-lg space-y-6">
            <div className="bg-background border rounded-lg p-6 space-y-4">
              <h3 className="font-semibold">Account Information</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Name</span>
                  <span className="font-medium">{user?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium">{user?.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Role</span>
                  <span className="font-medium">{user?.role}</span>
                </div>
              </div>
            </div>

            <div className="bg-background border rounded-lg p-6 space-y-4">
              <h3 className="font-semibold">Change Password</h3>
              <div className="space-y-2">
                <Label>Current Password</Label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>New Password</Label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Confirm New Password</Label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                />
              </div>
              <Button
                className="w-full"
                onClick={handleSubmit}
                disabled={resetMutation.isPending || !passwordForm.currentPassword || !passwordForm.newPassword}
              >
                {resetMutation.isPending ? "Updating..." : "Update Password"}
              </Button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}