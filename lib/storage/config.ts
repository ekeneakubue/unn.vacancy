import "server-only";

export type R2Config = {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  sessionSecret: string;
  endpoint: string;
};

const required = [
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET",
  "UPLOAD_SESSION_SECRET",
] as const;

export function missingR2Settings() {
  return required.filter((name) => !process.env[name]?.trim());
}

export function getR2Config(): R2Config | null {
  if (missingR2Settings().length > 0) return null;

  const accountId = process.env.R2_ACCOUNT_ID!.trim();
  return {
    accountId,
    accessKeyId: process.env.R2_ACCESS_KEY_ID!.trim(),
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!.trim(),
    bucket: process.env.R2_BUCKET!.trim(),
    sessionSecret: process.env.UPLOAD_SESSION_SECRET!.trim(),
    endpoint: process.env.R2_ENDPOINT?.trim() || `https://${accountId}.r2.cloudflarestorage.com`,
  };
}
