"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/lib/generated/prisma/client";
import { getApplicantDetail } from "@/lib/applicants";
import { getCurrentStaff } from "@/lib/auth/staff";
import { prisma } from "@/lib/prisma";
import { deleteObject } from "@/lib/storage/r2";

export async function loadApplicantDetail(id: string) {
  if (!(await getCurrentStaff())) {
    return { error: "Sign in to continue.", detail: null };
  }

  const applicantId = id.trim();
  if (!applicantId) {
    return { error: "That application is no longer available.", detail: null };
  }

  const detail = await getApplicantDetail(applicantId);
  if (!detail) {
    return { error: "That application is no longer available.", detail: null };
  }

  return { error: null, detail };
}

function refreshApplicantViews() {
  revalidatePath("/admin/applicants");
  revalidatePath("/admin");
  revalidatePath("/admin/vacancies");
}

export async function deleteApplicant(id: string) {
  if (!(await getCurrentStaff())) {
    return { error: "Sign in to continue." };
  }

  const applicantId = id.trim();
  if (!applicantId) return { error: "That application is no longer available to delete." };

  const applicant = await prisma.applicant.findUnique({
    where: { id: applicantId },
    select: {
      id: true,
      documents: { select: { storageKey: true } },
    },
  });
  if (!applicant) return { error: "That application is no longer available to delete." };

  try {
    await prisma.applicant.delete({ where: { id: applicant.id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return { error: "That application is no longer available to delete." };
    }
    return { error: "The application could not be deleted." };
  }

  await Promise.all(
    applicant.documents.map(async (document) => {
      try {
        await deleteObject(document.storageKey);
      } catch {
        // The application record is already removed. A leftover object can be cleared later.
      }
    }),
  );

  refreshApplicantViews();
  return { error: null };
}
