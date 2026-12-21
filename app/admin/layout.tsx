import type { Metadata } from "next";
import { requireStaff, staffInitials } from "@/lib/auth/staff";
import { staffRoles } from "@/lib/users";
import { AdminShell } from "./_components/admin-shell";

export const metadata: Metadata = {
  title: { default: "Admin Dashboard | UNN Recruitment Portal", template: "%s | UNN Admin" },
  robots: { index: false, follow: false },
};

export const instant = false;

const roleLabels: Record<string, (typeof staffRoles)[number]> = {
  SUPER_ADMIN: "Super Admin",
  REGISTRAR: "Registrar",
  REVIEWER: "Reviewer",
  VIEWER: "Viewer",
};

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const staff = await requireStaff();

  return (
    <AdminShell
      staff={{
        name: staff.name,
        role: roleLabels[staff.role] ?? staff.role,
        initials: staffInitials(staff.name),
      }}
    >
      {children}
    </AdminShell>
  );
}
