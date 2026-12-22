import { getCurrentStaff } from "@/lib/auth/staff";
import { prisma } from "@/lib/prisma";
import { readObject } from "@/lib/storage/r2";

function safeFilename(name: string) {
  return name.replace(/["\r\n]/g, "").trim() || "document";
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await getCurrentStaff())) {
    return new Response("Sign in to continue.", { status: 401 });
  }

  const { id } = await params;
  const document = await prisma.applicantDocument.findUnique({
    where: { id },
    select: {
      storageKey: true,
      originalName: true,
      contentType: true,
    },
  });
  if (!document) {
    return new Response("Document not found.", { status: 404 });
  }

  const object = await readObject(document.storageKey);
  if (!object) {
    return new Response("The document could not be opened.", { status: 502 });
  }

  const filename = safeFilename(document.originalName);
  return new Response(object.body, {
    headers: {
      "Content-Type": document.contentType || object.contentType || "application/octet-stream",
      "Content-Disposition": `inline; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      ...(object.size > 0 ? { "Content-Length": String(object.size) } : {}),
    },
  });
}
