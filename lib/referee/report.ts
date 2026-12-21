import "server-only";

import { prisma } from "@/lib/prisma";
import type { RefereeRecommendation } from "@/lib/generated/prisma/enums";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const recommendationOptions = [
  { value: "STRONGLY_RECOMMEND", label: "Strongly recommend" },
  { value: "RECOMMEND", label: "Recommend" },
  { value: "RESERVATIONS", label: "Recommend with reservations" },
  { value: "DO_NOT_RECOMMEND", label: "Do not recommend" },
] as const;

export type RefereeLookup = {
  reference: string;
  email: string;
  applicantName: string;
  position: string;
  refereeName: string;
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
      vacancy: { select: { title: true } },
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

  return {
    reference: applicant.reference,
    email,
    applicantName: applicant.fullName,
    position: applicant.vacancy.title,
    refereeName: referee.name,
    submitted: Boolean(referee.report),
  };
}

export type RefereeReportInput = {
  reference: string;
  email: string;
  position: string;
  institution: string;
  phone: string;
  relationship: string;
  periodKnown: string;
  capacity: string;
  knowledge: string;
  suitability: string;
  recommendation: string;
  report: string;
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

  const recommendation = recommendationOptions.find((option) => option.value === input.recommendation)?.value;
  if (!recommendation) throw new Error("Select a recommendation.");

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
        position: required(input.position, "Your official position"),
        institution: required(input.institution, "Institution or organisation"),
        phone: input.phone.trim() || null,
        relationship: required(input.relationship, "Relationship to the applicant"),
        periodKnown: required(input.periodKnown, "Period you have known the applicant"),
        capacity: required(input.capacity, "Capacity in which you know the applicant"),
        knowledge: required(input.knowledge, "Your knowledge of the applicant's work"),
        suitability: required(input.suitability, "Suitability for the post"),
        recommendation: recommendation as RefereeRecommendation,
        report: required(input.report, "Confidential report"),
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
