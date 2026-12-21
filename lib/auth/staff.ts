import "server-only";

import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@/lib/generated/prisma/enums";
import { readStaffSessionToken, STAFF_SESSION_COOKIE } from "@/lib/auth/token";

export type CurrentStaff = {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  role: UserRole;
};

export async function getCurrentStaff(): Promise<CurrentStaff | null> {
  await io();
  const token = (await cookies()).get(STAFF_SESSION_COOKIE)?.value;
  const session = readStaffSessionToken(token);
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      department: true,
      role: true,
      status: true,
    },
  });
  if (!user || user.status !== "ACTIVE") return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone ?? "",
    department: user.department ?? "",
    role: user.role,
  };
}

export async function requireStaff() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/login");
  return staff;
}

export function staffInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = (parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : parts[0]?.[1] ?? "");
  return letters.toUpperCase() || "ST";
}
