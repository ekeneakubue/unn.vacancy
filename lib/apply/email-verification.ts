import "server-only";

import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

const CHALLENGE_TTL_MS = 15 * 60 * 1000;
const VERIFIED_TTL_MS = 30 * 24 * 60 * 60 * 1000;

type Challenge = {
  email: string;
  codeHash: string;
  expiresAt: number;
};

type VerifiedEmail = {
  email: string;
  expiresAt: number;
};

function secret() {
  return process.env.UPLOAD_SESSION_SECRET?.trim() || "";
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

function encode(value: object) {
  const payload = Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function decode<T>(token: string | null): T | null {
  if (!secret() || !token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

function hashCode(email: string, code: string) {
  return createHmac("sha256", secret()).update(`${email}:${code}`).digest("base64url");
}

export function createVerificationCode() {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function createChallenge(email: string, code: string) {
  const challenge: Challenge = {
    email,
    codeHash: hashCode(email, code),
    expiresAt: Date.now() + CHALLENGE_TTL_MS,
  };
  return encode(challenge);
}

export function createVerifiedToken(email: string) {
  const verified: VerifiedEmail = {
    email,
    expiresAt: Date.now() + VERIFIED_TTL_MS,
  };
  return encode(verified);
}

export function confirmChallenge(token: string, email: string, code: string) {
  const challenge = decode<Challenge>(token);
  if (!challenge || challenge.expiresAt < Date.now()) return null;
  if (challenge.email !== email) return null;
  const expected = hashCode(email, code);
  const left = Buffer.from(challenge.codeHash);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;

  return createVerifiedToken(email);
}

export function readVerifiedEmail(token: string | null, email: string) {
  const verified = decode<VerifiedEmail>(token);
  if (!verified || verified.expiresAt < Date.now()) return null;
  if (verified.email !== email) return null;
  return verified;
}
