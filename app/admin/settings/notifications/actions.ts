"use server";

import { revalidatePath } from "next/cache";
import { getCurrentStaff } from "@/lib/auth/staff";
import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type NotificationTemplateInput = {
  id: string;
  title: string;
  detail: string;
  subject: string;
  letter: string;
};

export async function saveNotificationTemplate(input: NotificationTemplateInput) {
  if (!(await getCurrentStaff())) {
    return { error: "Sign in to continue." };
  }

  const id = input.id.trim();
  const title = input.title.trim();
  const detail = input.detail.trim();
  const subject = input.subject.trim();
  const letter = input.letter.trim();

  if (!id || !title || !detail || !subject || !letter) {
    return { error: "Enter the message title, when it is sent, the email subject and the full letter." };
  }

  try {
    const existing = await prisma.notificationTemplate.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      return { error: "That notification template is no longer available to edit." };
    }

    await prisma.notificationTemplate.update({
      where: { id },
      data: { title, detail, subject, letter },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return { error: "That notification template is no longer available to edit." };
    }
    return { error: "The notification template could not be saved." };
  }

  revalidatePath("/admin/settings/notifications");
  return { error: null };
}

export async function deleteNotificationTemplate(id: string) {
  if (!(await getCurrentStaff())) {
    return { error: "Sign in to continue." };
  }

  const templateId = id.trim();
  if (!templateId) {
    return { error: "That notification template is no longer available to delete." };
  }

  try {
    await prisma.notificationTemplate.delete({ where: { id: templateId } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return { error: "That notification template is no longer available to delete." };
    }
    return { error: "The notification template could not be deleted." };
  }

  revalidatePath("/admin/settings/notifications");
  return { error: null };
}
