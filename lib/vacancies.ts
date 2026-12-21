import "server-only";

import { vacancies as publishedVacancies, type Vacancy } from "@/app/_data/vacancies";
import { prisma } from "@/lib/prisma";
import { vacancyGuidelineHref } from "@/lib/storage/guideline-href";
import type { VacancyCategory, VacancyStatus } from "@/lib/generated/prisma/enums";

export const vacancyCategories = [
  "Management",
  "Academic Staff",
  "Senior Non-Teaching Staff",
  "Junior Staff",
] as const;

export type VacancyCategoryLabel = (typeof vacancyCategories)[number];

const categoryToDb: Record<VacancyCategoryLabel, VacancyCategory> = {
  Management: "MANAGEMENT",
  "Academic Staff": "ACADEMIC_STAFF",
  "Senior Non-Teaching Staff": "SENIOR_NON_TEACHING_STAFF",
  "Junior Staff": "JUNIOR_STAFF",
};

const categoryFromDb: Record<VacancyCategory, VacancyCategoryLabel> = {
  MANAGEMENT: "Management",
  ACADEMIC_STAFF: "Academic Staff",
  SENIOR_NON_TEACHING_STAFF: "Senior Non-Teaching Staff",
  JUNIOR_STAFF: "Junior Staff",
};

const statusFromDb: Record<VacancyStatus, "Draft" | "Open" | "Closed"> = {
  DRAFT: "Draft",
  OPEN: "Open",
  CLOSED: "Closed",
};

export type AdminVacancy = Vacancy & {
  status: "Draft" | "Open" | "Closed";
  applicantCount: number;
};

export function categoryEnum(label: string): VacancyCategory | null {
  return vacancyCategories.includes(label as VacancyCategoryLabel)
    ? categoryToDb[label as VacancyCategoryLabel]
    : null;
}

function toVacancy(row: {
  slug: string;
  title: string;
  reference: string;
  category: VacancyCategory;
  summary: string;
  salary: string | null;
  tenure: string | null;
  closes: string;
  requirements: string[];
  guidelinesHref: string;
  guidelinesName: string | null;
  applyHref: string;
}): Vacancy {
  return {
    slug: row.slug,
    title: row.title,
    reference: row.reference,
    category: categoryFromDb[row.category],
    summary: row.summary,
    salary: row.salary ?? undefined,
    tenure: row.tenure ?? undefined,
    closes: row.closes,
    requirements: row.requirements,
    guidelinesHref: vacancyGuidelineHref(row.slug),
    guidelinesName: row.guidelinesName ?? undefined,
    applyHref: row.applyHref,
  };
}

export async function listAdminVacancies(): Promise<AdminVacancy[]> {
  const rows = await prisma.vacancy.findMany({
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { applicants: true } } },
  });
  const bySlug = new Map(rows.map((row) => [row.slug, row]));

  const listed = publishedVacancies.map((vacancy) => {
    const row = bySlug.get(vacancy.slug);
    if (!row) return { ...vacancy, status: "Open" as const, applicantCount: 0 };
    return {
      ...toVacancy(row),
      status: statusFromDb[row.status],
      applicantCount: row._count.applicants,
    };
  });

  for (const row of rows) {
    if (publishedVacancies.some((vacancy) => vacancy.slug === row.slug)) continue;
    listed.push({
      ...toVacancy(row),
      status: statusFromDb[row.status],
      applicantCount: row._count.applicants,
    });
  }

  return listed;
}

export async function listOpenVacancies(): Promise<Vacancy[]> {
  const rows = await prisma.vacancy.findMany({
    where: { status: "OPEN" },
    orderBy: { createdAt: "asc" },
  });
  return rows.map(toVacancy);
}

export function categoriesFromVacancies(vacancies: Vacancy[]) {
  const present = new Set(vacancies.map((vacancy) => vacancy.category));
  const ordered = vacancyCategories.filter((category) => present.has(category));
  const extra = [...present].filter(
    (category) => !vacancyCategories.includes(category as VacancyCategoryLabel),
  );
  return [...ordered, ...extra];
}

export function publishedVacancy(slug: string) {
  return publishedVacancies.find((vacancy) => vacancy.slug === slug) ?? null;
}

export function publishedVacancyByReference(reference: string) {
  return publishedVacancies.find((vacancy) => vacancy.reference === reference) ?? null;
}

export function vacancySlug(title: string) {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "vacancy";
}
