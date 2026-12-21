import { getR2Config } from "@/lib/storage/config";
import {
  contentTypeFor,
  extensionFor,
  safeFilename,
  validateUpload,
} from "@/lib/storage/documents";
import { createUploadUrl } from "@/lib/storage/r2";
import { allowRequest, clientKey } from "@/lib/storage/rate-limit";
import { objectKey, readUploadSession } from "@/lib/storage/session";

export async function POST(request: Request) {
  if (!getR2Config()) {
    return Response.json({ error: "File storage is not connected." }, { status: 503 });
  }
  if (!allowRequest(`presign:${clientKey(request)}`, 40, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many uploads. Try again shortly." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as {
    token?: string;
    document?: string;
    filename?: string;
    contentType?: string;
    size?: number;
  } | null;

  const session = readUploadSession(body?.token ?? null);
  if (!session) {
    return Response.json({ error: "The upload session has expired. Submit the application again." }, { status: 401 });
  }

  const document = String(body?.document ?? "");
  const filename = String(body?.filename ?? "");
  const size = Number(body?.size);
  const contentType = contentTypeFor(String(body?.contentType ?? ""), filename);
  const problem = validateUpload({
    document,
    filename,
    contentType: contentType ?? "",
    size,
  });
  if (problem || !contentType) {
    return Response.json({ error: problem ?? "That file type is not accepted." }, { status: 400 });
  }

  const extension = extensionFor(contentType, filename);
  if (!extension) {
    return Response.json({ error: "That file type is not accepted." }, { status: 400 });
  }

  const key = objectKey(session.id, document, extension);
  const metadata = {
    document,
    session: session.id,
    original: safeFilename(filename),
  };
  const uploadUrl = await createUploadUrl({ key, contentType, metadata });
  if (!uploadUrl) {
    return Response.json({ error: "File storage is not connected." }, { status: 503 });
  }

  return Response.json({
    key,
    uploadUrl,
    headers: {
      "Content-Type": contentType,
      "x-amz-meta-document": metadata.document,
      "x-amz-meta-session": metadata.session,
      "x-amz-meta-original": metadata.original,
    },
    contentType,
  });
}
