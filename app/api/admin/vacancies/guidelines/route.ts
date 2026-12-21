import { getCurrentStaff } from "@/lib/auth/staff";
import { getR2Config } from "@/lib/storage/config";
import {
  guidelineFilename,
  guidelineObjectKey,
  isPdfBytes,
  isVacancySlug,
  validateGuidelinePdf,
} from "@/lib/storage/guidelines";
import { putObject } from "@/lib/storage/r2";
import { allowRequest, clientKey } from "@/lib/storage/rate-limit";
import { prisma } from "@/lib/prisma";
import { publishedVacancy } from "@/lib/vacancies";

export async function POST(request: Request) {
  if (!(await getCurrentStaff())) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  if (!getR2Config()) {
    return Response.json({ error: "File storage is not connected." }, { status: 503 });
  }
  if (!allowRequest(`guideline:${clientKey(request)}`, 20, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many uploads. Try again shortly." }, { status: 429 });
  }

  const form = await request.formData().catch(() => null);
  const slug = String(form?.get("slug") ?? "").trim();
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Choose a guideline PDF to upload." }, { status: 400 });
  }

  const problem = validateGuidelinePdf({
    filename: file.name,
    contentType: file.type,
    size: file.size,
  });
  if (!isVacancySlug(slug) || problem) {
    return Response.json({ error: problem ?? "That vacancy could not be updated." }, { status: 400 });
  }

  const existing = await prisma.vacancy.findUnique({ where: { slug }, select: { id: true } });
  if (!existing && !publishedVacancy(slug)) {
    return Response.json({ error: "That vacancy is no longer available to edit." }, { status: 404 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isPdfBytes(bytes)) {
    return Response.json({ error: "The guideline must be a PDF file." }, { status: 400 });
  }

  const name = guidelineFilename(file.name);
  const key = guidelineObjectKey(slug);
  try {
    const stored = await putObject({
      key,
      body: bytes,
      contentType: "application/pdf",
      metadata: { slug, original: name, kind: "guideline" },
    });
    if (!stored) {
      return Response.json({ error: "File storage is not connected." }, { status: 503 });
    }
  } catch {
    return Response.json({ error: "The guideline PDF could not be stored." }, { status: 502 });
  }

  return Response.json({ key, name });
}
