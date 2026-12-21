import { lookupApplication, markEmailVerified } from "@/lib/apply/application-state";
import { confirmChallenge } from "@/lib/apply/email-verification";
import { allowRequest, clientKey } from "@/lib/storage/rate-limit";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (!allowRequest(`verify-confirm:${clientKey(request)}`, 12, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many verification attempts. Try again shortly." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as {
    email?: string;
    code?: string;
    challengeToken?: string;
  } | null;
  const email = String(body?.email ?? "").trim().toLowerCase();
  const code = String(body?.code ?? "").trim();
  const challengeToken = String(body?.challengeToken ?? "");

  if (!emailPattern.test(email)) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (!/^\d{6}$/.test(code)) {
    return Response.json({ error: "Enter the 6-digit verification code." }, { status: 400 });
  }

  const verificationToken = confirmChallenge(challengeToken, email, code);
  if (!verificationToken) {
    return Response.json({ error: "That verification code is invalid or has expired." }, { status: 400 });
  }

  const existing = await lookupApplication(email);
  if (existing.status === "submitted") {
    return Response.json({
      verificationToken,
      email,
      submitted: true,
      reference: existing.reference,
    });
  }

  await markEmailVerified(email);
  const draft = await lookupApplication(email);
  return Response.json({
    verificationToken,
    email,
    submitted: false,
    step: draft.status === "draft" ? draft.step : 1,
    reached: draft.status === "draft" ? draft.reached : 1,
    values: draft.status === "draft" ? draft.values : { email },
  });
}
