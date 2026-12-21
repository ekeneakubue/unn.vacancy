import { getR2Config } from "@/lib/storage/config";
import {
  contentTypeFor,
  extensionFor,
  matchesMagicBytes,
  safeFilename,
  validateUpload,
} from "@/lib/storage/documents";
import { putObject } from "@/lib/storage/r2";
import { allowRequest, clientKey } from "@/lib/storage/rate-limit";
import { objectKey, readUploadSession } from "@/lib/storage/session";

export async function POST(request: Request) {
  if (!getR2Config()) {
    return Response.json({ error: "File storage is not connected." }, { status: 503 });
  }
  if (!allowRequest(`store:${clientKey(request)}`, 40, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many uploads. Try again shortly." }, { status: 429 });
  }

  const form = await request.formData().catch(() => null);
  const session = readUploadSession(String(form?.get("token") ?? ""));
  if (!session) {
    return Response.json({ error: "The upload session has expired. Submit the application again." }, { status: 401 });
  }

  const document = String(form?.get("document") ?? "");
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Choose a file to upload." }, { status: 400 });
  }

  const contentType = contentTypeFor(file.type, file.name);
  const problem = validateUpload({
    document,
    filename: file.name,
    contentType: contentType ?? "",
    size: file.size,
  });
  if (problem || !contentType) {
    return Response.json({ error: problem ?? "That file type is not accepted." }, { status: 400 });
  }

  const extension = extensionFor(contentType, file.name);
  if (!extension) {
    return Response.json({ error: "That file type is not accepted." }, { status: 400 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!matchesMagicBytes(contentType, bytes)) {
    return Response.json({ error: "The stored file did not match the upload rules." }, { status: 400 });
  }

  const key = objectKey(session.id, document, extension);
  const originalName = safeFilename(file.name);
  try {
    const stored = await putObject({
      key,
      body: bytes,
      contentType,
      metadata: {
        document,
        session: session.id,
        original: originalName,
      },
    });
    if (!stored) {
      return Response.json({ error: "File storage is not connected." }, { status: 503 });
    }
  } catch {
    return Response.json({ error: "The document could not be stored." }, { status: 502 });
  }

  const certificateName = String(form?.get("certificateName") ?? "").trim();
  return Response.json({
    key,
    document,
    size: file.size,
    contentType,
    originalName,
    certificateName: certificateName || undefined,
  });
}
