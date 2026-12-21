import "server-only";

import { Resend } from "resend";
import { getMailConfig } from "@/lib/mail/config";

export { mailConfigured, missingMailSettings } from "@/lib/mail/config";

export type MailMessage = {
  to: string;
  subject: string;
  text: string;
  idempotencyKey?: string;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function letterHtml(text: string) {
  return `<div style="font-family:Georgia,serif;color:#041208;line-height:1.6">
  <p style="margin:0 0 16px;color:#146E18;font-weight:700">University of Nigeria, Nsukka</p>
  <p style="margin:0 0 16px;color:#146E18">Office of the Registrar</p>
  <div>${escapeHtml(text).replaceAll("\n", "<br>")}</div>
</div>`;
}

export async function sendMail(message: MailMessage) {
  const config = getMailConfig();
  if (!config) {
    throw new Error("The mail service is not connected.");
  }

  const resend = new Resend(config.apiKey);
  const { error } = await resend.emails.send(
    {
      from: config.from,
      to: [message.to],
      replyTo: config.replyTo,
      subject: message.subject,
      text: message.text,
      html: letterHtml(message.text),
    },
    message.idempotencyKey ? { idempotencyKey: message.idempotencyKey } : undefined,
  );

  if (error) {
    throw new Error(error.message || "The email could not be sent.");
  }
}

export async function sendVerificationEmail(email: string, code: string) {
  await sendMail({
    to: email,
    subject: "Verify your email address | UNN Recruitment Portal",
    text: `Dear Applicant,

Your verification code for the University of Nigeria, Nsukka recruitment portal is ${code}.

This code expires in 15 minutes. If you did not start an application, you can ignore this email.

The University will never ask you to pay a fee for this application.

Office of the Registrar
University of Nigeria, Nsukka`,
  });
}
