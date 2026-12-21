import { createHmac, timingSafeEqual } from "node:crypto";

export const STAFF_SESSION_COOKIE = "unn_staff_session";
export const STAFF_SESSION_HOURS = 12;
export const STAFF_SESSION_REMEMBER_DAYS = 30;

export type StaffSession = {
  userId: string;
  expiresAt: number;
};

export function staffSessionSecret() {
  return process.env.STAFF_SESSION_SECRET?.trim() || process.env.UPLOAD_SESSION_SECRET?.trim() || "";
}

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createStaffSessionToken(userId: string, remember: boolean) {
  const secret = staffSessionSecret();
  if (!secret) return null;

  const ttlMs = remember
    ? STAFF_SESSION_REMEMBER_DAYS * 24 * 60 * 60 * 1000
    : STAFF_SESSION_HOURS * 60 * 60 * 1000;
  const session: StaffSession = {
    userId,
    expiresAt: Date.now() + ttlMs,
  };
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  return {
    session,
    token: `${payload}.${sign(payload, secret)}`,
    maxAge: Math.floor(ttlMs / 1000),
  };
}

export function readStaffSessionToken(token: string | null | undefined): StaffSession | null {
  const secret = staffSessionSecret();
  if (!secret || !token) return null;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = sign(payload, secret);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString()) as StaffSession;
    if (!session.userId || session.expiresAt < Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}
