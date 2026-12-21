import { mailConfigured, missingMailSettings } from "@/lib/mail";

export async function GET() {
  const missing = missingMailSettings();
  return Response.json({
    configured: mailConfigured(),
    provider: "Resend",
    missing,
  });
}
