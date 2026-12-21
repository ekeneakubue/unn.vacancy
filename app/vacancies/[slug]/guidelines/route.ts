import { prisma } from "@/lib/prisma";
import { isVacancySlug } from "@/lib/storage/guidelines";
import { readObject } from "@/lib/storage/r2";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!isVacancySlug(slug)) {
    return new Response("Guideline not found.", { status: 404 });
  }

  const row = await prisma.vacancy.findUnique({
    where: { slug },
    select: { guidelinesKey: true, guidelinesName: true, guidelinesHref: true, status: true },
  });

  if (row?.guidelinesKey) {
    if (row.status !== "OPEN") {
      return new Response("Guideline not found.", { status: 404 });
    }

    const object = await readObject(row.guidelinesKey);
    if (!object) {
      return new Response("The guideline PDF could not be opened.", { status: 502 });
    }

    const filename = (row.guidelinesName || "guideline.pdf").replace(/"/g, "");
    return new Response(object.body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${filename}"`,
        "Cache-Control": "private, no-store",
        ...(object.size > 0 ? { "Content-Length": String(object.size) } : {}),
      },
    });
  }

  return new Response("Guideline not found.", { status: 404 });
}
