import "server-only";

export type MailConfig = {
  apiKey: string;
  from: string;
  replyTo?: string;
};

const required = ["RESEND_API_KEY", "MAIL_FROM"] as const;

export function missingMailSettings() {
  return required.filter((name) => !process.env[name]?.trim());
}

export function getMailConfig(): MailConfig | null {
  if (missingMailSettings().length > 0) return null;

  return {
    apiKey: process.env.RESEND_API_KEY!.trim(),
    from: process.env.MAIL_FROM!.trim(),
    replyTo: process.env.MAIL_REPLY_TO?.trim() || undefined,
  };
}

export function mailConfigured() {
  return getMailConfig() !== null;
}
