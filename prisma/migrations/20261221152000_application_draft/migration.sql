-- CreateTable
CREATE TABLE "ApplicationDraft" (
    "id" TEXT NOT NULL,
    "vacancySlug" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "verifiedAt" TIMESTAMP(3) NOT NULL,
    "step" INTEGER NOT NULL DEFAULT 1,
    "reached" INTEGER NOT NULL DEFAULT 1,
    "values" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApplicationDraft_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ApplicationDraft_vacancySlug_email_key" ON "ApplicationDraft"("vacancySlug", "email");

-- CreateIndex
CREATE INDEX "ApplicationDraft_email_idx" ON "ApplicationDraft"("email");
