import { readVerifiedEmail } from "@/lib/apply/email-verification";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    email?: string;
    verificationToken?: string;
  } | null;
  const email = String(body?.email ?? "").trim().toLowerCase();
  const verificationToken = String(body?.verificationToken ?? "");

  if (!emailPattern.test(email) || !readVerifiedEmail(verificationToken, email)) {
    return Response.json({ verified: false, error: "Verify your email address before continuing." }, { status: 400 });
  }

  return Response.json({ verified: true, email });
}
