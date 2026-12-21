import "server-only";

import { prisma } from "@/lib/prisma";
import type { UserRole, UserStatus } from "@/lib/generated/prisma/enums";

export const staffRoles = ["Super Admin", "Registrar", "Reviewer", "Viewer"] as const;

export type StaffRoleLabel = (typeof staffRoles)[number];

const roleToDb: Record<StaffRoleLabel, UserRole> = {
  "Super Admin": "SUPER_ADMIN",
  Registrar: "REGISTRAR",
  Reviewer: "REVIEWER",
  Viewer: "VIEWER",
};

const roleFromDb: Record<UserRole, StaffRoleLabel> = {
  SUPER_ADMIN: "Super Admin",
  REGISTRAR: "Registrar",
  REVIEWER: "Reviewer",
  VIEWER: "Viewer",
};

const statusFromDb: Record<UserStatus, "Active" | "Invited" | "Disabled"> = {
  ACTIVE: "Active",
  INVITED: "Invited",
  DISABLED: "Disabled",
};

export type StaffUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  role: StaffRoleLabel;
  status: "Active" | "Invited" | "Disabled";
  lastSignInAt: Date | null;
};

export function staffRoleEnum(label: string): UserRole | null {
  return staffRoles.includes(label as StaffRoleLabel) ? roleToDb[label as StaffRoleLabel] : null;
}

export async function listStaffUsers(): Promise<StaffUser[]> {
  const rows = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      department: true,
      role: true,
      status: true,
      lastSignInAt: true,
    },
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone ?? "",
    department: row.department ?? "",
    role: roleFromDb[row.role],
    status: statusFromDb[row.status],
    lastSignInAt: row.lastSignInAt,
  }));
}

export async function countStaffUsers() {
  return prisma.user.count();
}
