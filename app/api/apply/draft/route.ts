import { lookupApplication, saveApplicationDraft } from "@/lib/apply/application-state";
import { readVerifiedEmail } from "@/lib/apply/email-verification";
import { allowRequest, clientKey } from "@/lib/storage/rate-limit";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (!allowRequest(`apply-draft:${clientKey(request)}`, 40, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many save attempts. Try again shortly." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as {
    email?: string;
    verificationToken?: string;
    step?: number;
    reached?: number;
    values?: Record<string, unknown>;
  } | null;

  const email = String(body?.email ?? "").trim().toLowerCase();
  const verificationToken = String(body?.verificationToken ?? "");
  if (!emailPattern.test(email) || !readVerifiedEmail(verificationToken, email)) {
    return Response.json({ error: "Verify your email address before continuing." }, { status: 400 });
  }

  const existing = await lookupApplication(email);
  if (existing.status === "submitted") {
    return Response.json(
      { error: "An application with this email has been submitted.", submitted: true, reference: existing.reference },
      { status: 409 },
    );
  }

  const step = Number(body?.step);
  const reached = Number(body?.reached);
  await saveApplicationDraft({
    email,
    step: Number.isInteger(step) ? Math.max(0, step) : 1,
    reached: Number.isInteger(reached) ? Math.max(0, reached) : 1,
    values: { ...(body?.values ?? {}), email },
  });

  return Response.json({ saved: true });
}
