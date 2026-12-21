import { lookupApplication } from "@/lib/apply/application-state";
import { createChallenge, createVerificationCode } from "@/lib/apply/email-verification";
import { mailConfigured, sendVerificationEmail } from "@/lib/mail";
import { allowRequest, clientKey } from "@/lib/storage/rate-limit";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (!allowRequest(`verify-start:${clientKey(request)}`, 8, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many verification requests. Try again shortly." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as { email?: string } | null;
  const email = String(body?.email ?? "").trim().toLowerCase();
  if (!emailPattern.test(email)) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const existing = await lookupApplication(email);
  if (existing.status === "submitted") {
    return Response.json({
      alreadyVerified: true,
      submitted: true,
      email,
      reference: existing.reference,
    });
  }
  if (existing.status === "draft") {
    return Response.json({
      alreadyVerified: true,
      submitted: false,
      email,
      verificationToken: existing.verificationToken,
      step: existing.step,
      reached: existing.reached,
      values: existing.values,
    });
  }

  if (!mailConfigured()) {
    return Response.json(
      { error: "A verification email cannot be sent yet. The mail service is not connected." },
      { status: 503 },
    );
  }

  const code = createVerificationCode();
  try {
    await sendVerificationEmail(email, code);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "The verification email could not be sent.";
    console.error("Verification email failed:", detail);
    const domainUnverified = /domain is not verified|not verified/i.test(detail);
    const testingRecipient = /testing email address|example\.com/i.test(detail);
    return Response.json(
      {
        error: domainUnverified
          ? "The verification email could not be sent. The sender domain is not verified in Resend."
          : testingRecipient
            ? "The verification email could not be sent to that address."
            : "The verification email could not be sent.",
      },
      { status: 502 },
    );
  }

  return Response.json({
    challengeToken: createChallenge(email, code),
    expiresInMinutes: 15,
  });
}
