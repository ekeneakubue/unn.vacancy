import "server-only";

import { randomInt } from "node:crypto";
import { applicantFullName, childCountValue, qualificationSummary, type FormValues } from "@/app/apply/form-config";
import { lgasForState } from "@/app/apply/nigerian-lgas";
import { findApplyVacancy } from "@/lib/apply/application-state";
import { prisma } from "@/lib/prisma";
import type { ChildGender, DocumentKind, MaritalStatus } from "@/lib/generated/prisma/enums";

type StoredFile = {
  document: string;
  key: string;
  size: number;
  contentType: string;
  originalName?: string;
  certificateName?: string;
};

const maritalStatusMap: Record<string, MaritalStatus> = {
  Single: "SINGLE",
  Married: "MARRIED",
  Divorced: "DIVORCED",
  Widowed: "WIDOWED",
};

const childGenderMap: Record<string, ChildGender> = {
  Male: "MALE",
  Female: "FEMALE",
};

const documentKindMap: Record<string, DocumentKind> = {
  docApplicationLetter: "APPLICATION_LETTER",
  docPublications: "PUBLICATIONS",
  docCertificate: "CERTIFICATE",
  docVision: "VISION_STATEMENT",
  docNysc: "NYSC_CERTIFICATE",
};

function text(values: FormValues, name: string) {
  return String(values[name] ?? "").trim();
}

function optional(values: FormValues, name: string) {
  return text(values, name) || null;
}

function createReference() {
  return `UNN/LIB/26/${String(randomInt(0, 100000)).padStart(5, "0")}`;
}

function completeRows<T extends Record<string, string>>(rows: T[] | undefined, keys: (keyof T)[]) {
  return (rows ?? []).filter((row) => keys.every((key) => String(row[key] ?? "").trim()));
}

export async function saveSubmittedApplication(values: FormValues, files: StoredFile[]) {
  const vacancy = await findApplyVacancy();
  if (!vacancy || vacancy.status !== "OPEN") {
    throw new Error("This vacancy is not open for applications.");
  }

  const email = text(values, "email").toLowerCase();
  const existing = await prisma.applicant.findUnique({
    where: { vacancyId_email: { vacancyId: vacancy.id, email } },
    select: { reference: true },
  });
  if (existing) {
    return { alreadySubmitted: true as const, reference: existing.reference };
  }

  const maritalStatus = maritalStatusMap[text(values, "maritalStatus")];
  if (!maritalStatus) throw new Error("Select a marital status.");

  const childCountRaw = text(values, "childCount");
  const childCount = childCountValue(values);
  if (!childCountRaw || childCount < 0 || childCount > 15) {
    throw new Error("Enter the number of children as a whole number from 0 to 15.");
  }
  const stateOfOrigin = text(values, "stateOfOrigin");
  const lga = text(values, "lga");
  if (!stateOfOrigin) throw new Error("Select a state of origin.");
  if (!lga) throw new Error("Select a local government area.");
  if (!lgasForState(stateOfOrigin).includes(lga)) {
    throw new Error("Select a local government area in the chosen state.");
  }

  const employmentRows = values.employment ?? [];
  if (
    employmentRows.some((row) => {
      const filled = [row.employer, row.post, row.date].map((value) => value.trim());
      return filled.some(Boolean) && !filled.every(Boolean);
    })
  ) {
    throw new Error("Complete the previous employer, post held and date for each employment row you enter.");
  }
  const employment = completeRows(employmentRows, ["employer", "post", "date"]);
  if (employment.length === 0) throw new Error("Enter at least one previous employment.");
  const present = values.presentEmployment ?? { employer: "", post: "", salary: "" };
  if (!present.employer.trim() || !present.post.trim() || !present.salary.trim()) {
    throw new Error("Complete the employer, post and salary for present employment.");
  }
  if (!files.some((file) => file.document === "docNysc")) {
    throw new Error("Upload your NYSC discharge certificate or evidence of exception.");
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const reference = createReference();
    try {
      const applicant = await prisma.applicant.create({
        data: {
          reference,
          vacancyId: vacancy.id,
          surname: text(values, "surname"),
          firstName: text(values, "firstName"),
          otherNames: optional(values, "otherNames"),
          fullName: applicantFullName(values),
          dateOfBirth: new Date(`${text(values, "dateOfBirth")}T00:00:00.000Z`),
          placeOfBirth: text(values, "placeOfBirth"),
          maritalStatus,
          nationality: text(values, "nationality"),
          homeAddress: text(values, "homeAddress"),
          postalAddress: text(values, "postalAddress"),
          email,
          phone: text(values, "phone"),
          childCount,
          stateOfOrigin,
          lga,
          nin: text(values, "nin"),
          altPhone: optional(values, "altPhone"),
          fullQualifications:
            text(values, "fullQualifications") ||
            completeRows(values.qualifications, ["qualification", "year"])
              .map((row) => qualificationSummary(row))
              .join("\n"),
          presentEmployer: present.employer.trim(),
          presentPost: present.post.trim(),
          presentSalary: present.salary.trim(),
          declaration: Boolean(values.declaration),
          children: {
            create: Array.from({ length: childCount }, (_, index) => {
              const number = index + 1;
              return {
                name: text(values, `childName${number}`),
                gender: childGenderMap[text(values, `childGender${number}`)] ?? "MALE",
                age: Number(text(values, `childAge${number}`)),
                sortOrder: number,
              };
            }),
          },
          qualifications: {
            create: completeRows(values.qualifications, ["qualification", "year"]).map((row, index) => ({
              qualification: row.qualification.trim(),
              grade: row.grade.trim(),
              year: row.year.trim(),
              sortOrder: index + 1,
            })),
          },
          experiences: {
            create: completeRows(values.experiences, ["role", "organisation", "period"]).map((row, index) => ({
              ...row,
              sortOrder: index + 1,
            })),
          },
          institutions: {
            create: completeRows(values.institutions, ["institution", "programme", "period"]).map((row, index) => ({
              ...row,
              sortOrder: index + 1,
            })),
          },
          achievements: {
            create: completeRows(values.achievements, ["achievement", "body", "year"]).map((row, index) => ({
              ...row,
              sortOrder: index + 1,
            })),
          },
          communityServices: {
            create: completeRows(values.communityServices, ["service", "organisation", "period"]).map((row, index) => ({
              ...row,
              sortOrder: index + 1,
            })),
          },
          honours: {
            create: completeRows(values.honours, ["award", "body", "year"]).map((row, index) => ({
              ...row,
              sortOrder: index + 1,
            })),
          },
          employment: {
            create: employment.map((row, index) => ({
              ...row,
              sortOrder: index + 1,
            })),
          },
          associations: {
            create: completeRows(values.associations, ["association", "membershipNumber", "year"]).map((row, index) => ({
              ...row,
              sortOrder: index + 1,
            })),
          },
          extracurricular: {
            create: completeRows(values.extracurricular, ["activity", "organisation", "period"]).map((row, index) => ({
              ...row,
              sortOrder: index + 1,
            })),
          },
          referees: {
            create: [1, 2, 3].map((number) => ({
              number,
              name: text(values, `referee${number}Name`),
              address: text(values, `referee${number}Address`),
              email: text(values, `referee${number}Email`).toLowerCase(),
              phone: text(values, `referee${number}Phone`),
            })),
          },
          documents: {
            create: files
              .filter((file) => documentKindMap[file.document])
              .map((file) => ({
                kind: documentKindMap[file.document],
                certificateName: file.certificateName ?? null,
                originalName: file.originalName || file.key.split("/").pop() || "document",
                contentType: file.contentType,
                sizeBytes: file.size,
                storageKey: file.key,
              })),
          },
        },
        select: { reference: true },
      });

      await prisma.applicationDraft.deleteMany({
        where: { vacancySlug: vacancy.slug, email },
      });

      return { alreadySubmitted: false as const, reference: applicant.reference };
    } catch (error) {
      const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
      if (code === "P2002") {
        const duplicate = await prisma.applicant.findUnique({
          where: { vacancyId_email: { vacancyId: vacancy.id, email } },
          select: { reference: true },
        });
        if (duplicate) return { alreadySubmitted: true as const, reference: duplicate.reference };
        continue;
      }
      throw error;
    }
  }

  throw new Error("The application could not be submitted.");
}
