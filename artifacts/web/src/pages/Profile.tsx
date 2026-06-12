import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useUpdateProfile, useChangePassword } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, User } from "lucide-react";
import { toast } from "sonner";

export default function Profile() {
  const { user, login, token } = useAuth();
  const updateMutation = useUpdateProfile();
  const passwordMutation = useChangePassword();

  const [profile, setProfile] = useState({
    firstName: user?.firstName ?? "",
    lastName: user?.lastName ?? "",
    phone: user?.phone ?? "",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
  });

  function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    updateMutation.mutate(
      { data: { ...profile, phone: profile.phone || null } },
      {
        onSuccess: (updatedUser) => {
          toast.success("Profile updated");
          if (token) login(token, updatedUser);
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.error ?? "Update failed");
        },
      }
    );
  }

  function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    passwordMutation.mutate(
      { data: passwords },
      {
        onSuccess: () => {
          toast.success("Password changed successfully");
          setPasswords({ currentPassword: "", newPassword: "" });
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.error ?? "Failed to change password");
        },
      }
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
          <User className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold">{user?.firstName} {user?.lastName}</h1>
          <p className="text-muted-foreground text-sm">{user?.email}</p>
          <span className="inline-flex text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium capitalize mt-1">{user?.role}</span>
        </div>
      </div>

      {/* Profile form */}
      <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm">
        <h2 className="font-semibold mb-4">Personal Information</h2>
        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>First Name</Label>
              <Input
                value={profile.firstName}
                onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Last Name</Label>
              <Input
                value={profile.lastName}
                onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Phone</Label>
            <Input
              type="tel"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            />
          </div>
          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Save Changes
          </Button>
        </form>
      </div>

      {/* Password form */}
      <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm">
        <h2 className="font-semibold mb-4">Change Password</h2>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Current Password</Label>
            <Input
              type="password"
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>New Password</Label>
            <Input
              type="password"
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              minLength={6}
              required
            />
          </div>
          <Button type="submit" disabled={passwordMutation.isPending}>
            {passwordMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
}
