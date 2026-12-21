import { randomUUID } from "node:crypto";
import { contentTypeFor, matchesMagicBytes, safeFilename } from "./documents";
import { isVacancySlug } from "./guideline-href";

export { isGuidelinePdfHref, isVacancySlug, vacancyGuidelineHref } from "./guideline-href";

export const GUIDELINE_MAX_BYTES = 10 * 1024 * 1024;

export function guidelineObjectKey(slug: string) {
  return `vacancies/${slug}/guidelines/${randomUUID()}.pdf`;
}

export function keyBelongsToVacancy(key: string, slug: string) {
  return (
    isVacancySlug(slug) &&
    key.startsWith(`vacancies/${slug}/guidelines/`) &&
    key.endsWith(".pdf") &&
    !key.includes("..") &&
    key.split("/").length === 4
  );
}

export function validateGuidelinePdf(input: {
  filename: string;
  contentType: string;
  size: number;
}) {
  const contentType = contentTypeFor(input.contentType, input.filename);
  if (contentType !== "application/pdf") return "The guideline must be a PDF file.";
  if (!Number.isFinite(input.size) || input.size <= 0) return "The file is empty.";
  if (input.size > GUIDELINE_MAX_BYTES) return "The guideline PDF must be no larger than 10 MB.";
  return null;
}

export function guidelineFilename(filename: string) {
  const safe = safeFilename(filename);
  return safe.toLowerCase().endsWith(".pdf") ? safe : `${safe}.pdf`;
}

export function isPdfBytes(bytes: Uint8Array) {
  return matchesMagicBytes("application/pdf", bytes);
}
