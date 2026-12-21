-- CreateEnum
CREATE TYPE "RefereeRecommendation" AS ENUM ('STRONGLY_RECOMMEND', 'RECOMMEND', 'RESERVATIONS', 'DO_NOT_RECOMMEND');

-- CreateTable
CREATE TABLE "RefereeReport" (
    "id" TEXT NOT NULL,
    "refereeId" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    "institution" TEXT NOT NULL,
    "phone" TEXT,
    "relationship" TEXT NOT NULL,
    "periodKnown" TEXT NOT NULL,
    "capacity" TEXT NOT NULL,
    "knowledge" TEXT NOT NULL,
    "suitability" TEXT NOT NULL,
    "recommendation" "RefereeRecommendation" NOT NULL,
    "report" TEXT NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RefereeReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RefereeReport_refereeId_key" ON "RefereeReport"("refereeId");

-- AddForeignKey
ALTER TABLE "RefereeReport" ADD CONSTRAINT "RefereeReport_refereeId_fkey" FOREIGN KEY ("refereeId") REFERENCES "ApplicantReferee"("id") ON DELETE CASCADE ON UPDATE CASCADE;
