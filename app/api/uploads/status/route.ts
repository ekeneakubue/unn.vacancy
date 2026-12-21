import { missingR2Settings } from "@/lib/storage/config";
import { checkR2Connection } from "@/lib/storage/r2";

export async function GET() {
  const missing = missingR2Settings();
  if (missing.length > 0) {
    return Response.json({ configured: false, reachable: false, missing });
  }

  const status = await checkR2Connection();
  return Response.json({ ...status, missing: [] });
}
