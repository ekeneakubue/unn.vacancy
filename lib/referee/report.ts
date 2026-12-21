import "server-only";

import { prisma } from "@/lib/prisma";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type RefereeLookup = {
  reference: string;
  email: string;
  applicantName: string;
  position: string;
  refereeName: string;
  presentEmployer: string;
  presentPost: string;
  qualifications: string;
  submitted: boolean;
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function normalizeReference(reference: string) {
  return reference.trim().toUpperCase();
}

export async function lookupRefereeInvitation(referenceInput: string, emailInput: string): Promise<RefereeLookup | null> {
  const reference = normalizeReference(referenceInput);
  const email = normalizeEmail(emailInput);
  if (!reference || !emailPattern.test(email)) return null;

  const applicant = await prisma.applicant.findUnique({
    where: { reference },
    select: {
      fullName: true,
      reference: true,
      presentEmployer: true,
      presentPost: true,
      fullQualifications: true,
      vacancy: { select: { title: true } },
      qualifications: {
        orderBy: { sortOrder: "asc" },
        select: { qualification: true, grade: true, year: true },
      },
      referees: {
        where: { email: { equals: email, mode: "insensitive" } },
        select: {
          name: true,
          report: { select: { id: true } },
        },
      },
    },
  });

  const referee = applicant?.referees[0];
  if (!applicant || !referee) return null;

  const qualificationLines = applicant.qualifications
    .map((row) => [row.qualification, row.grade, row.year].map((part) => part.trim()).filter(Boolean).join(", "))
    .filter(Boolean);

  return {
    reference: applicant.reference,
    email,
    applicantName: applicant.fullName,
    position: applicant.vacancy.title,
    refereeName: referee.name,
    presentEmployer: applicant.presentEmployer,
    presentPost: applicant.presentPost,
    qualifications: qualificationLines.join("\n") || applicant.fullQualifications,
    submitted: Boolean(referee.report),
  };
}

export type RefereeReportInput = {
  reference: string;
  email: string;
  character: string;
  academicRecords: string;
  administrativeAbilities: string;
  generalComment: string;
  declaration: boolean;
};

function required(value: string, label: string) {
  const text = value.trim();
  if (!text) throw new Error(`${label} is required.`);
  return text;
}

export async function saveRefereeReport(input: RefereeReportInput) {
  const invitation = await lookupRefereeInvitation(input.reference, input.email);
  if (!invitation) {
    throw new Error("No referee invitation matches that reference and email address.");
  }
  if (invitation.submitted) {
    return { alreadySubmitted: true as const, invitation };
  }
  if (!input.declaration) {
    throw new Error("Confirm that this report is true and may be used for this recruitment.");
  }

  const applicant = await prisma.applicant.findUnique({
    where: { reference: invitation.reference },
    select: {
      referees: {
        where: { email: { equals: invitation.email, mode: "insensitive" } },
        select: { id: true },
      },
    },
  });
  const refereeId = applicant?.referees[0]?.id;
  if (!refereeId) {
    throw new Error("No referee invitation matches that reference and email address.");
  }

  try {
    await prisma.refereeReport.create({
      data: {
        refereeId,
        character: required(input.character, "Applicant's character"),
        academicRecords: required(input.academicRecords, "Applicant's academic records"),
        administrativeAbilities: required(input.administrativeAbilities, "Applicant's administrative abilities"),
        generalComment: required(input.generalComment, "General comment about the applicant"),
      },
    });
  } catch (error) {
    if (isUniqueConflict(error)) {
      return { alreadySubmitted: true as const, invitation };
    }
    throw error;
  }

  return { alreadySubmitted: false as const, invitation };
}

function isUniqueConflict(error: unknown) {
  return Boolean(error && typeof error === "object" && "code" in error && error.code === "P2002");
}
