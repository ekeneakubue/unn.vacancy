import { getR2Config } from "@/lib/storage/config";
import { allowRequest, clientKey } from "@/lib/storage/rate-limit";
import { createUploadSession } from "@/lib/storage/session";

export async function POST(request: Request) {
  if (!getR2Config()) {
    return Response.json({ error: "File storage is not connected." }, { status: 503 });
  }
  if (!allowRequest(`session:${clientKey(request)}`, 20, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many upload sessions. Try again shortly." }, { status: 429 });
  }

  const created = createUploadSession();
  if (!created) {
    return Response.json({ error: "File storage is not connected." }, { status: 503 });
  }

  return Response.json({
    token: created.token,
    expiresAt: created.session.expiresAt,
  });
}
