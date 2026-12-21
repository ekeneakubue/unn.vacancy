-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('SUPER_ADMIN', 'REGISTRAR', 'REVIEWER', 'VIEWER');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'INVITED', 'DISABLED');

-- CreateEnum
CREATE TYPE "VacancyCategory" AS ENUM ('MANAGEMENT', 'ACADEMIC_STAFF', 'SENIOR_NON_TEACHING_STAFF', 'JUNIOR_STAFF');

-- CreateEnum
CREATE TYPE "VacancyStatus" AS ENUM ('DRAFT', 'OPEN', 'CLOSED');

-- CreateEnum
CREATE TYPE "ApplicantStage" AS ENUM ('SUBMITTED', 'SCREENING', 'SHORTLISTED', 'UNSUCCESSFUL');

-- CreateEnum
CREATE TYPE "MaritalStatus" AS ENUM ('SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED');

-- CreateEnum
CREATE TYPE "DocumentKind" AS ENUM ('APPLICATION_LETTER', 'CURRICULUM_VITAE', 'ACADEMIC_CERTIFICATE', 'PROFESSIONAL_CERTIFICATE', 'NYSC_CERTIFICATE', 'VISION_STATEMENT', 'OTHER_CERTIFICATE');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "department" TEXT,
    "role" "UserRole" NOT NULL,
    "status" "UserStatus" NOT NULL DEFAULT 'INVITED',
    "passwordHash" TEXT NOT NULL,
    "lastSignInAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vacancy" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "category" "VacancyCategory" NOT NULL,
    "summary" TEXT NOT NULL,
    "salary" TEXT,
    "tenure" TEXT,
    "closes" TEXT NOT NULL,
    "requirements" TEXT[],
    "guidelinesHref" TEXT NOT NULL DEFAULT '/guidelines',
    "applyHref" TEXT NOT NULL DEFAULT '/apply',
    "status" "VacancyStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Vacancy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Applicant" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "vacancyId" TEXT NOT NULL,
    "stage" "ApplicantStage" NOT NULL DEFAULT 'SUBMITTED',
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "dateOfBirth" DATE NOT NULL,
    "placeOfBirth" TEXT NOT NULL,
    "maritalStatus" "MaritalStatus" NOT NULL,
    "nationality" TEXT NOT NULL,
    "stateOfOrigin" TEXT,
    "lga" TEXT,
    "children" TEXT,
    "nin" TEXT NOT NULL,
    "homeAddress" TEXT NOT NULL,
    "postalAddress" TEXT NOT NULL,
    "altPhone" TEXT,
    "experience" TEXT NOT NULL,
    "memberships" TEXT NOT NULL,
    "publications" TEXT NOT NULL,
    "achievements" TEXT,
    "community" TEXT,
    "declaration" BOOLEAN NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Applicant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicantEducation" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "qualification" TEXT NOT NULL,
    "institution" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "grade" TEXT,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "ApplicantEducation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicantEmployment" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "employer" TEXT NOT NULL,
    "post" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "salary" TEXT,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "ApplicantEmployment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicantReferee" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "position" TEXT,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "address" TEXT NOT NULL,

    CONSTRAINT "ApplicantReferee_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicantDocument" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "kind" "DocumentKind" NOT NULL,
    "originalName" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "storageKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApplicantDocument_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "User_status_idx" ON "User"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Vacancy_slug_key" ON "Vacancy"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Vacancy_reference_key" ON "Vacancy"("reference");

-- CreateIndex
CREATE INDEX "Vacancy_status_idx" ON "Vacancy"("status");

-- CreateIndex
CREATE INDEX "Vacancy_category_idx" ON "Vacancy"("category");

-- CreateIndex
CREATE UNIQUE INDEX "Applicant_reference_key" ON "Applicant"("reference");

-- CreateIndex
CREATE INDEX "Applicant_stage_idx" ON "Applicant"("stage");

-- CreateIndex
CREATE INDEX "Applicant_fullName_idx" ON "Applicant"("fullName");

-- CreateIndex
CREATE UNIQUE INDEX "Applicant_vacancyId_email_key" ON "Applicant"("vacancyId", "email");

-- CreateIndex
CREATE UNIQUE INDEX "Applicant_vacancyId_nin_key" ON "Applicant"("vacancyId", "nin");

-- CreateIndex
CREATE INDEX "ApplicantEducation_applicantId_idx" ON "ApplicantEducation"("applicantId");

-- CreateIndex
CREATE INDEX "ApplicantEmployment_applicantId_idx" ON "ApplicantEmployment"("applicantId");

-- CreateIndex
CREATE UNIQUE INDEX "ApplicantReferee_applicantId_number_key" ON "ApplicantReferee"("applicantId", "number");

-- CreateIndex
CREATE UNIQUE INDEX "ApplicantReferee_applicantId_email_key" ON "ApplicantReferee"("applicantId", "email");

-- CreateIndex
CREATE UNIQUE INDEX "ApplicantDocument_storageKey_key" ON "ApplicantDocument"("storageKey");

-- CreateIndex
CREATE INDEX "ApplicantDocument_applicantId_kind_idx" ON "ApplicantDocument"("applicantId", "kind");

-- AddForeignKey
ALTER TABLE "Applicant" ADD CONSTRAINT "Applicant_vacancyId_fkey" FOREIGN KEY ("vacancyId") REFERENCES "Vacancy"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicantEducation" ADD CONSTRAINT "ApplicantEducation_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "Applicant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicantEmployment" ADD CONSTRAINT "ApplicantEmployment_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "Applicant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicantReferee" ADD CONSTRAINT "ApplicantReferee_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "Applicant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicantDocument" ADD CONSTRAINT "ApplicantDocument_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "Applicant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
