"use server";

import { revalidatePath } from "next/cache";
import { getCurrentStaff } from "@/lib/auth/staff";
import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { deleteObject, inspectObject } from "@/lib/storage/r2";
import { vacancyGuidelineHref } from "@/lib/storage/guideline-href";
import {
  isPdfBytes,
  keyBelongsToVacancy,
  validateGuidelinePdf,
} from "@/lib/storage/guidelines";
import {
  categoryEnum,
  publishedVacancy,
  publishedVacancyByReference,
  vacancySlug,
} from "@/lib/vacancies";

export type VacancySaveInput = {
  slug: string;
  title: string;
  reference: string;
  category: string;
  summary: string;
  salary: string;
  tenure: string;
  closes: string;
  requirements: string;
  guidelinesKey?: string;
  guidelinesName?: string;
};

export async function saveVacancyChanges(input: VacancySaveInput) {
  if (!(await getCurrentStaff())) {
    return { error: "Sign in to continue." };
  }

  const slug = input.slug.trim();
  const title = input.title.trim();
  const reference = input.reference.trim();
  const category = categoryEnum(input.category.trim());
  const summary = input.summary.trim();
  const salary = input.salary.trim();
  const tenure = input.tenure.trim();
  const closes = input.closes.trim();
  const requirements = input.requirements
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (!slug || !title || !reference || !category || !summary || !closes || requirements.length === 0) {
    return { error: "Enter the position, reference, category, summary, closing date and requirements." };
  }

  try {
    const existing = await prisma.vacancy.findUnique({ where: { slug } });
    const published = publishedVacancy(slug);
    if (!existing && !published) {
      return { error: "That vacancy is no longer available to edit." };
    }

    const guideline = await confirmedGuideline(slug, input.guidelinesKey, input.guidelinesName);
    if (guideline && "error" in guideline) return guideline;

    await prisma.vacancy.upsert({
      where: { slug },
      create: {
        slug,
        title,
        reference,
        category,
        summary,
        salary: salary || null,
        tenure: tenure || null,
        closes,
        requirements,
        guidelinesHref: guideline?.href ?? vacancyGuidelineHref(slug),
        guidelinesKey: guideline?.key ?? null,
        guidelinesName: guideline?.name ?? null,
        applyHref: published?.applyHref ?? "/apply",
        status: "OPEN",
        publishedAt: new Date(),
      },
      update: {
        title,
        reference,
        category,
        summary,
        salary: salary || null,
        tenure: tenure || null,
        closes,
        requirements,
        ...(guideline
          ? {
              guidelinesHref: guideline.href,
              guidelinesKey: guideline.key,
              guidelinesName: guideline.name,
            }
          : {}),
      },
    });

    if (guideline && existing?.guidelinesKey && existing.guidelinesKey !== guideline.key) {
      await deleteObject(existing.guidelinesKey);
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "Another vacancy already uses that reference." };
    }
    return { error: "The vacancy changes could not be saved." };
  }

  revalidatePath("/admin/vacancies");
  revalidatePath("/admin");
  revalidatePath("/vacancies");
  return { error: null };
}

async function confirmedGuideline(slug: string, keyValue?: string, nameValue?: string) {
  const key = keyValue?.trim() ?? "";
  if (!key) return null;
  if (!keyBelongsToVacancy(key, slug)) {
    return { error: "The guideline PDF could not be saved." };
  }

  const object = await inspectObject(key);
  if (!object) return { error: "File storage is not connected." };

  const problem = validateGuidelinePdf({
    filename: key,
    contentType: object.contentType,
    size: object.size,
  });
  if (problem || object.metadata.kind !== "guideline" || object.metadata.slug !== slug || !isPdfBytes(object.bytes)) {
    return { error: problem ?? "The guideline PDF could not be saved." };
  }

  return {
    key,
    name: nameValue?.trim() || object.metadata.original || "guideline.pdf",
    href: vacancyGuidelineHref(slug),
  };
}

export type VacancyPublishInput = {
  title: string;
  reference: string;
  category: string;
  summary: string;
  salary: string;
  tenure: string;
  closes: string;
  requirements: string;
};

async function nextVacancySlug(title: string) {
  const base = vacancySlug(title);
  let slug = base;
  let suffix = 2;

  while (publishedVacancy(slug) || (await prisma.vacancy.findUnique({ where: { slug }, select: { id: true } }))) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

export async function publishVacancy(input: VacancyPublishInput) {
  if (!(await getCurrentStaff())) {
    return { error: "Sign in to continue." };
  }

  const title = input.title.trim();
  const reference = input.reference.trim();
  const category = categoryEnum(input.category.trim());
  const summary = input.summary.trim();
  const salary = input.salary.trim();
  const tenure = input.tenure.trim();
  const closes = input.closes.trim();
  const requirements = input.requirements
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (!title || !reference || !category || !summary || !closes || requirements.length === 0) {
    return { error: "Enter the position, reference, category, summary, closing date and requirements." };
  }

  try {
    const existingReference = await prisma.vacancy.findUnique({
      where: { reference },
      select: { id: true },
    });
    if (existingReference || publishedVacancyByReference(reference)) {
      return { error: "Another vacancy already uses that reference." };
    }

    const slug = await nextVacancySlug(title);
    await prisma.vacancy.create({
      data: {
        slug,
        title,
        reference,
        category,
        summary,
        salary: salary || null,
        tenure: tenure || null,
        closes,
        requirements,
        guidelinesHref: vacancyGuidelineHref(slug),
        applyHref: "/apply",
        status: "OPEN",
        publishedAt: new Date(),
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "Another vacancy already uses that reference." };
    }
    return { error: "The vacancy could not be published." };
  }

  revalidatePath("/admin/vacancies");
  revalidatePath("/admin");
  revalidatePath("/vacancies");
  return { error: null };
}

export async function deleteVacancy(slug: string) {
  if (!(await getCurrentStaff())) {
    return { error: "Sign in to continue." };
  }

  const vacancySlugValue = slug.trim();
  if (!vacancySlugValue) {
    return { error: "That vacancy is no longer available to delete." };
  }

  const vacancy = await prisma.vacancy.findUnique({
    where: { slug: vacancySlugValue },
    select: {
      id: true,
      slug: true,
      guidelinesKey: true,
      _count: { select: { applicants: true } },
    },
  });
  if (!vacancy) {
    return { error: "That vacancy is no longer available to delete." };
  }
  if (vacancy._count.applicants > 0) {
    return { error: "This vacancy has submitted applications and cannot be deleted." };
  }

  try {
    await prisma.$transaction([
      prisma.applicationDraft.deleteMany({ where: { vacancySlug: vacancy.slug } }),
      prisma.vacancy.delete({ where: { id: vacancy.id } }),
    ]);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return { error: "That vacancy is no longer available to delete." };
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return { error: "This vacancy has submitted applications and cannot be deleted." };
    }
    return { error: "The vacancy could not be deleted." };
  }

  if (vacancy.guidelinesKey) {
    try {
      await deleteObject(vacancy.guidelinesKey);
    } catch {
      // The vacancy record is already removed. A leftover guideline PDF can be cleared later.
    }
  }

  revalidatePath("/admin/vacancies");
  revalidatePath("/admin");
  revalidatePath("/vacancies");
  return { error: null };
}
