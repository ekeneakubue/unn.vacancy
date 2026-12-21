import { lookupApplication } from "@/lib/apply/application-state";
import { readVerifiedEmail } from "@/lib/apply/email-verification";
import { saveSubmittedApplication } from "@/lib/apply/save-application";
import { mailConfigured } from "@/lib/mail";
import { sendNotificationTemplate } from "@/lib/notifications";
import { allowRequest, clientKey } from "@/lib/storage/rate-limit";
import { applicantFullName, type FormValues } from "@/app/apply/form-config";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const position = "University Librarian";

type StoredFile = {
  document: string;
  key: string;
  size: number;
  contentType: string;
  originalName?: string;
  certificateName?: string;
};

export async function POST(request: Request) {
  if (!allowRequest(`apply-complete:${clientKey(request)}`, 6, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many submission attempts. Try again shortly." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as {
    email?: string;
    verificationToken?: string;
    values?: FormValues;
    files?: StoredFile[];
  } | null;

  const email = String(body?.email ?? "").trim().toLowerCase();
  const verificationToken = String(body?.verificationToken ?? "");
  const values = (body?.values ?? {}) as FormValues;
  const files = Array.isArray(body?.files) ? body.files : [];

  if (!emailPattern.test(email) || !readVerifiedEmail(verificationToken, email)) {
    return Response.json({ error: "Verify your email address before continuing." }, { status: 400 });
  }

  const existing = await lookupApplication(email);
  if (existing.status === "submitted") {
    return Response.json(
      {
        error: "An application with this email has been submitted.",
        submitted: true,
        reference: existing.reference,
      },
      { status: 409 },
    );
  }

  values.email = email;
  const applicantName = applicantFullName(values);
  if (!applicantName) {
    return Response.json({ error: "Enter your full name before submitting." }, { status: 400 });
  }

  let saved: { alreadySubmitted: boolean; reference: string };
  try {
    saved = await saveSubmittedApplication(values, files);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "The application could not be submitted." },
      { status: 500 },
    );
  }

  if (saved.alreadySubmitted) {
    return Response.json(
      {
        error: "An application with this email has been submitted.",
        submitted: true,
        reference: saved.reference,
      },
      { status: 409 },
    );
  }

  const reference = saved.reference;
  if (!mailConfigured()) {
    return Response.json({
      reference,
      mailConfigured: false,
      acknowledgementSent: false,
      refereeEmailsSent: 0,
    });
  }

  let acknowledgementSent = false;
  try {
    await sendNotificationTemplate(
      "application-acknowledgement",
      email,
      { position, reference },
      `application-acknowledgement/${reference}`,
    );
    acknowledgementSent = true;
  } catch {
    acknowledgementSent = false;
  }

  let refereeEmailsSent = 0;
  const origin = new URL(request.url).origin;
  for (const number of [1, 2, 3]) {
    const refereeName = String(values[`referee${number}Name`] ?? "").trim();
    const refereeEmail = String(values[`referee${number}Email`] ?? "").trim().toLowerCase();
    if (!refereeName || !emailPattern.test(refereeEmail) || refereeEmail === email) continue;
    const refereeFormUrl = `${origin}/referee-form?reference=${encodeURIComponent(reference)}&email=${encodeURIComponent(refereeEmail)}`;
    try {
      await sendNotificationTemplate(
        "referee-request",
        refereeEmail,
        {
          applicant_name: applicantName,
          position,
          referee_name: refereeName,
          reference,
          referee_form_url: refereeFormUrl,
        },
        `referee-request/${reference}/${number}`,
      );
      refereeEmailsSent += 1;
    } catch {
      // Keep the application submission even if a referee email fails.
    }
  }

  return Response.json({
    reference,
    mailConfigured: true,
    acknowledgementSent,
    refereeEmailsSent,
  });
}
