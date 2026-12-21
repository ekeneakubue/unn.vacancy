import "server-only";

import { sendMail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";

export type NotificationMessage = {
  id: string;
  title: string;
  detail: string;
  subject: string;
  letter: string;
};

const defaultTemplates = [
  {
    key: "application-acknowledgement",
    title: "Application acknowledgement",
    detail: "Sent to the applicant after a submission is received.",
    subject: "Application received: {{position}}",
    letter: `Dear Applicant,

Thank you for applying to the University of Nigeria, Nsukka. Your application for {{position}} has been received and will be reviewed after the closing date.

Your application reference is {{reference}}.

Keep this email. All further updates will be sent to this address. The University will never ask you to pay a fee for this application.

Office of the Registrar
University of Nigeria, Nsukka`,
    sortOrder: 1,
  },
  {
    key: "referee-request",
    title: "Referee request",
    detail: "Sent to each referee named on the application.",
    subject: "Referee request: {{applicant_name}} for {{position}}",
    letter: `Dear {{referee_name}},

{{applicant_name}} has applied for the post of {{position}} at the University of Nigeria, Nsukka, and has named you as a referee.

Please click on the link below to complete your referee report on the applicant's character, academic records, administrative abilities and a general comment.

{{referee_form_url}}

The form loads the applicant's details from this invitation. Your report will be treated in confidence and used only for this recruitment.

Office of the Registrar
University of Nigeria, Nsukka`,
    sortOrder: 2,
  },
  {
    key: "shortlist-invitation",
    title: "Shortlist invitation",
    detail: "Sent when an applicant is invited to the next stage.",
    subject: "Invitation to the next stage: {{position}}",
    letter: `Dear Applicant,

Following the screening of applications for {{position}}, you have been invited to the next stage of recruitment.

Date: {{interview_date}}
Time: {{interview_time}}
Venue: {{interview_venue}}

Please bring the original documents listed in the vacancy guidelines. Quote your application reference {{reference}} in any correspondence.

Office of the Registrar
University of Nigeria, Nsukka`,
    sortOrder: 3,
  },
  {
    key: "unsuccessful-application",
    title: "Unsuccessful application",
    detail: "Sent when an application is closed without a shortlist.",
    subject: "Outcome of your application: {{position}}",
    letter: `Dear Applicant,

Thank you for applying for the post of {{position}} at the University of Nigeria, Nsukka.

After careful consideration, your application has not been shortlisted on this occasion.

We appreciate the time you took to apply and wish you well in your career.

Office of the Registrar
University of Nigeria, Nsukka`,
    sortOrder: 4,
  },
] as const;

export async function listNotificationTemplates(): Promise<NotificationMessage[]> {
  const count = await prisma.notificationTemplate.count();
  if (count === 0) {
    await prisma.notificationTemplate.createMany({
      data: [...defaultTemplates],
      skipDuplicates: true,
    });
  }

  const rows = await prisma.notificationTemplate.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    detail: row.detail,
    subject: row.subject,
    letter: row.letter,
  }));
}

export function fillNotificationTemplate(text: string, values: Record<string, string>) {
  return text.replace(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi, (_, name: string) => values[name] ?? "");
}

export async function sendNotificationTemplate(
  key: string,
  to: string,
  values: Record<string, string>,
  idempotencyKey?: string,
) {
  await listNotificationTemplates();
  const template = await prisma.notificationTemplate.findUnique({ where: { key } });
  if (!template) {
    throw new Error("That notification template is no longer available.");
  }

  await sendMail({
    to,
    subject: fillNotificationTemplate(template.subject, values),
    text: fillNotificationTemplate(template.letter, values),
    idempotencyKey,
  });
}
