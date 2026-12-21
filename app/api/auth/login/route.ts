import { cookies } from "next/headers";
import { createStaffSessionToken, STAFF_SESSION_COOKIE } from "@/lib/auth/token";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { allowRequest, clientKey } from "@/lib/storage/rate-limit";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (!allowRequest(`staff-login:${clientKey(request)}`, 8, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many sign-in attempts. Try again shortly." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as {
    email?: string;
    password?: string;
    remember?: boolean;
  } | null;

  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  const remember = Boolean(body?.remember);

  if (!email || !password) {
    return Response.json({ error: "Enter your staff email address and password." }, { status: 400 });
  }
  if (!emailPattern.test(email)) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (password.length > 128) {
    return Response.json({ error: "The email or password is incorrect." }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true, status: true },
  });
  const passwordMatches = user ? await verifyPassword(password, user.passwordHash) : false;
  if (!user || !passwordMatches) {
    return Response.json({ error: "The email or password is incorrect." }, { status: 401 });
  }
  if (user.status !== "ACTIVE") {
    return Response.json({ error: "This staff account is not active." }, { status: 403 });
  }

  const created = createStaffSessionToken(user.id, remember);
  if (!created) {
    return Response.json({ error: "Sign-in is not configured. Please contact the ICT administrator." }, { status: 503 });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastSignInAt: new Date() },
  });

  (await cookies()).set(STAFF_SESSION_COOKIE, created.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: created.maxAge,
  });

  return Response.json({ ok: true });
}
