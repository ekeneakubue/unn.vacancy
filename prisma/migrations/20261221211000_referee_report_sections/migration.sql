-- AlterTable
ALTER TABLE "RefereeReport" DROP COLUMN "position",
DROP COLUMN "institution",
DROP COLUMN "phone",
DROP COLUMN "relationship",
DROP COLUMN "periodKnown",
DROP COLUMN "capacity",
DROP COLUMN "knowledge",
DROP COLUMN "suitability",
DROP COLUMN "recommendation",
DROP COLUMN "report",
ADD COLUMN "character" TEXT NOT NULL DEFAULT '',
ADD COLUMN "academicRecords" TEXT NOT NULL DEFAULT '',
ADD COLUMN "administrativeAbilities" TEXT NOT NULL DEFAULT '',
ADD COLUMN "generalComment" TEXT NOT NULL DEFAULT '';

ALTER TABLE "RefereeReport" ALTER COLUMN "character" DROP DEFAULT,
ALTER COLUMN "academicRecords" DROP DEFAULT,
ALTER COLUMN "administrativeAbilities" DROP DEFAULT,
ALTER COLUMN "generalComment" DROP DEFAULT;

-- DropEnum
DROP TYPE "RefereeRecommendation";
