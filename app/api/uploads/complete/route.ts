import { getR2Config } from "@/lib/storage/config";
import { documentSpec, matchesMagicBytes, validateUpload } from "@/lib/storage/documents";
import { deleteObject, inspectObject } from "@/lib/storage/r2";
import { allowRequest, clientKey } from "@/lib/storage/rate-limit";
import { keyBelongsToSession, readUploadSession } from "@/lib/storage/session";

export async function POST(request: Request) {
  if (!getR2Config()) {
    return Response.json({ error: "File storage is not connected." }, { status: 503 });
  }
  if (!allowRequest(`complete:${clientKey(request)}`, 40, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many uploads. Try again shortly." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as {
    token?: string;
    key?: string;
    document?: string;
    size?: number;
  } | null;

  const session = readUploadSession(body?.token ?? null);
  const key = String(body?.key ?? "");
  const document = String(body?.document ?? "");
  if (!session || !keyBelongsToSession(key, session.id)) {
    return Response.json({ error: "The upload session has expired. Submit the application again." }, { status: 401 });
  }

  try {
    const object = await inspectObject(key);
    if (!object) {
      return Response.json({ error: "File storage is not connected." }, { status: 503 });
    }

    const spec = documentSpec(document);
    const problem = validateUpload({
      document,
      filename: key,
      contentType: object.contentType,
      size: object.size,
    });
    const declaredSize = Number(body?.size);
    const valid =
      !problem &&
      spec &&
      object.metadata.document === document &&
      object.metadata.session === session.id &&
      object.size === declaredSize &&
      matchesMagicBytes(object.contentType, object.bytes);

    if (!valid) {
      await deleteObject(key);
      return Response.json(
        { error: problem ?? "The stored file did not match the upload rules and was removed." },
        { status: 400 },
      );
    }

    return Response.json({
      key,
      document,
      size: object.size,
      contentType: object.contentType,
    });
  } catch {
    return Response.json({ error: "The uploaded file could not be confirmed." }, { status: 502 });
  }
}
