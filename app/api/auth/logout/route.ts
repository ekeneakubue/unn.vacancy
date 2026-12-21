import { cookies } from "next/headers";
import { STAFF_SESSION_COOKIE } from "@/lib/auth/token";

export async function POST() {
  (await cookies()).delete(STAFF_SESSION_COOKIE);
  return Response.json({ ok: true });
}
