import "server-only";

import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { getR2Config } from "./config";

const SESSION_TTL_MS = 2 * 60 * 60 * 1000;

export type UploadSession = {
  id: string;
  expiresAt: number;
};

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createUploadSession() {
  const config = getR2Config();
  if (!config) return null;

  const session: UploadSession = {
    id: randomUUID(),
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  return { session, token: `${payload}.${sign(payload, config.sessionSecret)}` };
}

export function readUploadSession(token: string | null): UploadSession | null {
  const config = getR2Config();
  if (!config || !token) return null;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = sign(payload, config.sessionSecret);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString()) as UploadSession;
    if (!session.id || session.expiresAt < Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

export function objectKey(sessionId: string, document: string, extension: string) {
  return `applications/drafts/${sessionId}/${document}/${randomUUID()}.${extension}`;
}

export function keyBelongsToSession(key: string, sessionId: string) {
  return key.startsWith(`applications/drafts/${sessionId}/`) && !key.includes("..");
}
