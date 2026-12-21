-- CreateEnum
CREATE TYPE "ChildGender" AS ENUM ('MALE', 'FEMALE');

-- AlterEnum
ALTER TYPE "DocumentKind" RENAME TO "DocumentKind_old";
CREATE TYPE "DocumentKind" AS ENUM ('PUBLICATIONS', 'CERTIFICATE', 'VISION_STATEMENT', 'NYSC_CERTIFICATE');
ALTER TABLE "ApplicantDocument" ALTER COLUMN "kind" TYPE "DocumentKind" USING ("kind"::text::"DocumentKind");
DROP TYPE "DocumentKind_old";

-- AlterTable
ALTER TABLE "Applicant" DROP COLUMN "children",
DROP COLUMN "experience",
DROP COLUMN "memberships",
DROP COLUMN "publications",
DROP COLUMN "achievements",
DROP COLUMN "community",
ADD COLUMN "surname" TEXT NOT NULL,
ADD COLUMN "firstName" TEXT NOT NULL,
ADD COLUMN "otherNames" TEXT,
ADD COLUMN "childCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "fullQualifications" TEXT NOT NULL,
ADD COLUMN "presentEmployer" TEXT NOT NULL,
ADD COLUMN "presentPost" TEXT NOT NULL,
ADD COLUMN "presentSalary" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "ApplicantEmployment" DROP COLUMN "period",
DROP COLUMN "salary",
ADD COLUMN "date" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "ApplicantReferee" DROP COLUMN "position",
ALTER COLUMN "phone" SET NOT NULL;

-- AlterTable
ALTER TABLE "ApplicantDocument" ADD COLUMN "certificateName" TEXT;

-- DropTable
DROP TABLE "ApplicantEducation";

-- CreateTable
CREATE TABLE "ApplicantChild" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "gender" "ChildGender" NOT NULL,
    "age" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "ApplicantChild_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicantQualification" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "qualification" TEXT NOT NULL,
    "grade" TEXT NOT NULL,
    "year" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "ApplicantQualification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicantExperience" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "organisation" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "ApplicantExperience_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicantInstitution" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "institution" TEXT NOT NULL,
    "programme" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "ApplicantInstitution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicantAchievement" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "achievement" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "year" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "ApplicantAchievement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicantCommunityService" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "service" TEXT NOT NULL,
    "organisation" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "ApplicantCommunityService_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicantHonour" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "award" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "year" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "ApplicantHonour_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicantAssociation" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "association" TEXT NOT NULL,
    "membershipNumber" TEXT NOT NULL,
    "year" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "ApplicantAssociation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicantExtracurricular" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "activity" TEXT NOT NULL,
    "organisation" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "ApplicantExtracurricular_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ApplicantChild_applicantId_sortOrder_key" ON "ApplicantChild"("applicantId", "sortOrder");

-- CreateIndex
CREATE INDEX "ApplicantQualification_applicantId_idx" ON "ApplicantQualification"("applicantId");

-- CreateIndex
CREATE INDEX "ApplicantExperience_applicantId_idx" ON "ApplicantExperience"("applicantId");

-- CreateIndex
CREATE INDEX "ApplicantInstitution_applicantId_idx" ON "ApplicantInstitution"("applicantId");

-- CreateIndex
CREATE INDEX "ApplicantAchievement_applicantId_idx" ON "ApplicantAchievement"("applicantId");

-- CreateIndex
CREATE INDEX "ApplicantCommunityService_applicantId_idx" ON "ApplicantCommunityService"("applicantId");

-- CreateIndex
CREATE INDEX "ApplicantHonour_applicantId_idx" ON "ApplicantHonour"("applicantId");

-- CreateIndex
CREATE INDEX "ApplicantAssociation_applicantId_idx" ON "ApplicantAssociation"("applicantId");

-- CreateIndex
CREATE INDEX "ApplicantExtracurricular_applicantId_idx" ON "ApplicantExtracurricular"("applicantId");

-- AddForeignKey
ALTER TABLE "ApplicantChild" ADD CONSTRAINT "ApplicantChild_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "Applicant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicantQualification" ADD CONSTRAINT "ApplicantQualification_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "Applicant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicantExperience" ADD CONSTRAINT "ApplicantExperience_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "Applicant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicantInstitution" ADD CONSTRAINT "ApplicantInstitution_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "Applicant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicantAchievement" ADD CONSTRAINT "ApplicantAchievement_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "Applicant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicantCommunityService" ADD CONSTRAINT "ApplicantCommunityService_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "Applicant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicantHonour" ADD CONSTRAINT "ApplicantHonour_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "Applicant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicantAssociation" ADD CONSTRAINT "ApplicantAssociation_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "Applicant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicantExtracurricular" ADD CONSTRAINT "ApplicantExtracurricular_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "Applicant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
