"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { Prisma } from "@/lib/generated/prisma/client";
import { getApplicantDetail } from "@/lib/applicants";
import { getCurrentStaff } from "@/lib/auth/staff";
import { mailConfigured } from "@/lib/mail";
import { sendNotificationTemplate } from "@/lib/notifications";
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

async function requestOrigin() {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  if (!host) return null;
  const proto = headerList.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function sendRefereeReminder(applicantId: string, refereeNumber: number) {
  if (!(await getCurrentStaff())) {
    return { error: "Sign in to continue." };
  }

  const id = applicantId.trim();
  if (!id || ![1, 2, 3].includes(refereeNumber)) {
    return { error: "That referee is not on this application." };
  }

  if (!mailConfigured()) {
    return { error: "A reminder cannot be sent yet. The mail service is not connected." };
  }

  const applicant = await prisma.applicant.findUnique({
    where: { id },
    select: {
      reference: true,
      fullName: true,
      vacancy: { select: { title: true } },
      referees: {
        where: { number: refereeNumber },
        select: {
          name: true,
          email: true,
          report: { select: { id: true } },
        },
      },
    },
  });
  const referee = applicant?.referees[0];
  if (!applicant || !referee) {
    return { error: "That referee is not on this application." };
  }
  if (referee.report) {
    return { error: "This referee has already submitted a report." };
  }

  const origin = await requestOrigin();
  if (!origin) {
    return { error: "The reminder could not be sent." };
  }

  const refereeEmail = referee.email.trim().toLowerCase();
  const refereeFormUrl = `${origin}/referee-form?reference=${encodeURIComponent(applicant.reference)}&email=${encodeURIComponent(refereeEmail)}`;

  try {
    await sendNotificationTemplate(
      "referee-request",
      refereeEmail,
      {
        applicant_name: applicant.fullName,
        position: applicant.vacancy.title,
        referee_name: referee.name,
        reference: applicant.reference,
        referee_form_url: refereeFormUrl,
      },
      `referee-reminder/${applicant.reference}/${refereeNumber}/${Date.now()}`,
    );
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "The reminder could not be sent.",
    };
  }

  return { error: null };
}
