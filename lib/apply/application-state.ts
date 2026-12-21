import "server-only";

import { prisma } from "@/lib/prisma";
import { createVerifiedToken } from "@/lib/apply/email-verification";
import type { Prisma } from "@/lib/generated/prisma/client";

export const APPLY_VACANCY_SLUG = "university-librarian";

export type StoredDraftFile = {
  name: string;
  key: string;
  size: number;
  contentType: string;
};

export type ApplicationLookup =
  | { status: "new"; email: string }
  | {
      status: "draft";
      email: string;
      verificationToken: string;
      step: number;
      reached: number;
      values: Record<string, unknown>;
    }
  | { status: "submitted"; email: string; reference: string };

export async function findApplyVacancy() {
  return prisma.vacancy.findUnique({
    where: { slug: APPLY_VACANCY_SLUG },
    select: { id: true, slug: true, title: true, status: true },
  });
}

export async function lookupApplication(email: string): Promise<ApplicationLookup> {
  const vacancy = await findApplyVacancy();
  if (vacancy) {
    const submitted = await prisma.applicant.findUnique({
      where: { vacancyId_email: { vacancyId: vacancy.id, email } },
      select: { reference: true },
    });
    if (submitted) {
      return { status: "submitted", email, reference: submitted.reference };
    }
  }

  const draft = await prisma.applicationDraft.findUnique({
    where: { vacancySlug_email: { vacancySlug: APPLY_VACANCY_SLUG, email } },
  });
  if (!draft) return { status: "new", email };

  return {
    status: "draft",
    email,
    verificationToken: createVerifiedToken(email),
    step: draft.step,
    reached: draft.reached,
    values: (draft.values ?? {}) as Record<string, unknown>,
  };
}

export async function markEmailVerified(email: string) {
  await prisma.applicationDraft.upsert({
    where: { vacancySlug_email: { vacancySlug: APPLY_VACANCY_SLUG, email } },
    create: {
      vacancySlug: APPLY_VACANCY_SLUG,
      email,
      verifiedAt: new Date(),
      step: 1,
      reached: 1,
      values: { email },
    },
    update: { verifiedAt: new Date() },
  });
}

function asJson(values: Record<string, unknown>): Prisma.InputJsonValue {
  return values as Prisma.InputJsonValue;
}

export async function saveApplicationDraft(input: {
  email: string;
  step: number;
  reached: number;
  values: Record<string, unknown>;
}) {
  await prisma.applicationDraft.upsert({
    where: { vacancySlug_email: { vacancySlug: APPLY_VACANCY_SLUG, email: input.email } },
    create: {
      vacancySlug: APPLY_VACANCY_SLUG,
      email: input.email,
      verifiedAt: new Date(),
      step: input.step,
      reached: input.reached,
      values: asJson(input.values),
    },
    update: {
      step: input.step,
      reached: input.reached,
      values: asJson(input.values),
    },
  });
}
