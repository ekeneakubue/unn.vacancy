import { saveRefereeReport, type RefereeReportInput } from "@/lib/referee/report";
import { allowRequest, clientKey } from "@/lib/storage/rate-limit";

export async function POST(request: Request) {
  if (!allowRequest(`referee-submit:${clientKey(request)}`, 8, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many submission attempts. Try again shortly." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as Partial<RefereeReportInput> | null;
  try {
    const saved = await saveRefereeReport({
      reference: String(body?.reference ?? ""),
      email: String(body?.email ?? ""),
      position: String(body?.position ?? ""),
      institution: String(body?.institution ?? ""),
      phone: String(body?.phone ?? ""),
      relationship: String(body?.relationship ?? ""),
      periodKnown: String(body?.periodKnown ?? ""),
      capacity: String(body?.capacity ?? ""),
      knowledge: String(body?.knowledge ?? ""),
      suitability: String(body?.suitability ?? ""),
      recommendation: String(body?.recommendation ?? ""),
      report: String(body?.report ?? ""),
      declaration: Boolean(body?.declaration),
    });

    if (saved.alreadySubmitted) {
      return Response.json(
        {
          error: "A referee report for this invitation has already been submitted.",
          submitted: true,
        },
        { status: 409 },
      );
    }

    return Response.json({
      submitted: true,
      applicantName: saved.invitation.applicantName,
      position: saved.invitation.position,
      reference: saved.invitation.reference,
    });
  } catch (error) {
    console.error(error);
    const message = error instanceof Error ? error.message : "The referee report could not be submitted.";
    const known =
      message.endsWith("is required.") ||
      message.startsWith("No referee invitation") ||
      message.startsWith("Confirm that") ||
      message.startsWith("Select a recommendation");
    return Response.json(
      { error: known ? message : "The referee report could not be submitted." },
      { status: known ? 400 : 500 },
    );
  }
}
