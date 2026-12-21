import { lookupRefereeInvitation } from "@/lib/referee/report";
import { allowRequest, clientKey } from "@/lib/storage/rate-limit";

export async function POST(request: Request) {
  if (!allowRequest(`referee-lookup:${clientKey(request)}`, 12, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many attempts. Try again shortly." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as { reference?: string; email?: string } | null;
  try {
    const invitation = await lookupRefereeInvitation(String(body?.reference ?? ""), String(body?.email ?? ""));
    if (!invitation) {
      return Response.json(
        { error: "No referee invitation matches that reference and email address." },
        { status: 404 },
      );
    }

    return Response.json(invitation);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "The referee invitation could not be checked." }, { status: 500 });
  }
}
