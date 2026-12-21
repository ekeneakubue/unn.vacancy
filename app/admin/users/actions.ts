"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/lib/generated/prisma/client";
import { getCurrentStaff } from "@/lib/auth/staff";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { staffRoleEnum } from "@/lib/users";

export type StaffUserInput = {
  name: string;
  email: string;
  phone: string;
  department: string;
  role: string;
  password: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function createStaffUser(input: StaffUserInput) {
  if (!(await getCurrentStaff())) {
    return { error: "Sign in to continue." };
  }

  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.trim();
  const department = input.department.trim();
  const role = staffRoleEnum(input.role.trim());
  const password = input.password;

  if (!name || !email || !role || !password) {
    return { error: "Enter the staff member's name, email, role and password." };
  }
  if (!emailPattern.test(email)) {
    return { error: "Enter a valid staff email address." };
  }
  if (password.length < 8) {
    return { error: "Use a password of at least 8 characters." };
  }
  if (password.length > 128) {
    return { error: "Use a password of at most 128 characters." };
  }

  try {
    await prisma.user.create({
      data: {
        name,
        email,
        phone: phone || null,
        department: department || null,
        role,
        status: "ACTIVE",
        passwordHash: await hashPassword(password),
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "A staff account already uses that email." };
    }
    return { error: "The staff account could not be saved." };
  }

  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { error: null };
}

export type StaffUserUpdateInput = {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  role: string;
  password: string;
};

export async function updateStaffUser(input: StaffUserUpdateInput) {
  if (!(await getCurrentStaff())) {
    return { error: "Sign in to continue." };
  }

  const id = input.id.trim();
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.trim();
  const department = input.department.trim();
  const role = staffRoleEnum(input.role.trim());
  const password = input.password;

  if (!id || !name || !email || !role) {
    return { error: "Enter the staff member's name, email and role." };
  }
  if (!emailPattern.test(email)) {
    return { error: "Enter a valid staff email address." };
  }
  if (password && password.length < 8) {
    return { error: "Use a password of at least 8 characters." };
  }
  if (password.length > 128) {
    return { error: "Use a password of at most 128 characters." };
  }

  try {
    const existing = await prisma.user.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      return { error: "That staff account is no longer available to edit." };
    }

    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        phone: phone || null,
        department: department || null,
        role,
        ...(password ? { passwordHash: await hashPassword(password) } : {}),
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "A staff account already uses that email." };
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return { error: "That staff account is no longer available to edit." };
    }
    return { error: "The staff account changes could not be saved." };
  }

  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { error: null };
}

export async function deleteStaffUser(id: string) {
  if (!(await getCurrentStaff())) {
    return { error: "Sign in to continue." };
  }

  const userId = id.trim();
  if (!userId) {
    return { error: "That staff account is no longer available to delete." };
  }

  try {
    await prisma.user.delete({ where: { id: userId } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return { error: "That staff account is no longer available to delete." };
    }
    return { error: "The staff account could not be deleted." };
  }

  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { error: null };
}
