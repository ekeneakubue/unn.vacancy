import "server-only";

import { prisma } from "@/lib/prisma";
import type { ApplicantDetail, ApplicantDocumentItem } from "@/lib/applicant-detail";
import { documentKindLabels } from "@/lib/applicant-detail";
import type { ApplicantListItem } from "@/lib/applicant-list";
import type { ApplicantStage, ChildGender, MaritalStatus } from "@/lib/generated/prisma/enums";

export type { ApplicantListItem };

const maritalLabels: Record<MaritalStatus, string> = {
  SINGLE: "Single",
  MARRIED: "Married",
  DIVORCED: "Divorced",
  WIDOWED: "Widowed",
};

const genderLabels: Record<ChildGender, string> = {
  MALE: "Male",
  FEMALE: "Female",
};

const stageLabels: Record<ApplicantStage, string> = {
  SUBMITTED: "Submitted",
  SCREENING: "Screening",
  SHORTLISTED: "Shortlisted",
  UNSUCCESSFUL: "Unsuccessful",
};

const documentOrder: ApplicantDocumentItem["kind"][] = [
  "APPLICATION_LETTER",
  "PUBLICATIONS",
  "CERTIFICATE",
  "VISION_STATEMENT",
  "NYSC_CERTIFICATE",
];

function isoDate(value: Date) {
  return value.toISOString().slice(0, 10);
}

function isoDateTime(value: Date) {
  return value.toISOString().replace("T", " ").slice(0, 16);
}

export async function listApplicants(): Promise<ApplicantListItem[]> {
  const rows = await prisma.applicant.findMany({
    orderBy: { submittedAt: "desc" },
    select: {
      id: true,
      fullName: true,
      reference: true,
      email: true,
    },
  });

  return rows.map((row) => ({
    id: row.id,
    fullName: row.fullName,
    reference: row.reference,
    email: row.email,
  }));
}

export async function countApplicants() {
  return prisma.applicant.count();
}

export async function getApplicantDetail(id: string): Promise<ApplicantDetail | null> {
  const row = await prisma.applicant.findUnique({
    where: { id },
    include: {
      vacancy: { select: { title: true, reference: true } },
      children: { orderBy: { sortOrder: "asc" } },
      qualifications: { orderBy: { sortOrder: "asc" } },
      experiences: { orderBy: { sortOrder: "asc" } },
      institutions: { orderBy: { sortOrder: "asc" } },
      achievements: { orderBy: { sortOrder: "asc" } },
      communityServices: { orderBy: { sortOrder: "asc" } },
      honours: { orderBy: { sortOrder: "asc" } },
      employment: { orderBy: { sortOrder: "asc" } },
      associations: { orderBy: { sortOrder: "asc" } },
      extracurricular: { orderBy: { sortOrder: "asc" } },
      referees: {
        orderBy: { number: "asc" },
        include: { report: true },
      },
      documents: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!row) return null;

  const documents = [...row.documents].sort((left, right) => {
    const kind = documentOrder.indexOf(left.kind) - documentOrder.indexOf(right.kind);
    return kind !== 0 ? kind : left.createdAt.getTime() - right.createdAt.getTime();
  });

  return {
    id: row.id,
    reference: row.reference,
    vacancyTitle: row.vacancy.title,
    vacancyReference: row.vacancy.reference,
    stage: stageLabels[row.stage],
    submittedAt: isoDateTime(row.submittedAt),
    surname: row.surname,
    firstName: row.firstName,
    otherNames: row.otherNames ?? "",
    fullName: row.fullName,
    dateOfBirth: isoDate(row.dateOfBirth),
    placeOfBirth: row.placeOfBirth,
    maritalStatus: maritalLabels[row.maritalStatus],
    nationality: row.nationality,
    homeAddress: row.homeAddress,
    postalAddress: row.postalAddress,
    email: row.email,
    phone: row.phone,
    altPhone: row.altPhone ?? "",
    childCount: row.childCount,
    children: row.children.map((child) => ({
      name: child.name,
      gender: genderLabels[child.gender],
      age: child.age,
    })),
    stateOfOrigin: row.stateOfOrigin ?? "",
    lga: row.lga ?? "",
    nin: row.nin,
    qualifications: row.qualifications.map((item) => ({
      qualification: item.qualification,
      grade: item.grade,
      year: item.year,
    })),
    experiences: row.experiences.map((item) => ({
      role: item.role,
      organisation: item.organisation,
      period: item.period,
    })),
    institutions: row.institutions.map((item) => ({
      institution: item.institution,
      programme: item.programme,
      period: item.period,
    })),
    achievements: row.achievements.map((item) => ({
      achievement: item.achievement,
      body: item.body,
      year: item.year,
    })),
    communityServices: row.communityServices.map((item) => ({
      service: item.service,
      organisation: item.organisation,
      period: item.period,
    })),
    honours: row.honours.map((item) => ({
      award: item.award,
      body: item.body,
      year: item.year,
    })),
    employment: row.employment.map((item) => ({
      employer: item.employer,
      post: item.post,
      date: item.date,
    })),
    presentEmployer: row.presentEmployer,
    presentPost: row.presentPost,
    presentSalary: row.presentSalary,
    associations: row.associations.map((item) => ({
      association: item.association,
      membershipNumber: item.membershipNumber,
      year: item.year,
    })),
    extracurricular: row.extracurricular.map((item) => ({
      activity: item.activity,
      organisation: item.organisation,
      period: item.period,
    })),
    declaration: row.declaration,
    referees: row.referees.map((referee) => ({
      number: referee.number,
      name: referee.name,
      address: referee.address,
      email: referee.email,
      phone: referee.phone,
      report: referee.report
        ? {
            character: referee.report.character,
            academicRecords: referee.report.academicRecords,
            administrativeAbilities: referee.report.administrativeAbilities,
            generalComment: referee.report.generalComment,
            submittedAt: isoDateTime(referee.report.submittedAt),
          }
        : null,
    })),
    documents: documents.map((document) => ({
      id: document.id,
      kind: document.kind,
      label: document.certificateName?.trim() || documentKindLabels[document.kind],
      originalName: document.originalName,
      contentType: document.contentType,
      sizeBytes: document.sizeBytes,
    })),
  };
}
