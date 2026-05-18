import { createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

export const ADMIN_SESSION_COOKIE = "gallerio_admin";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS
  };
}

export function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 24) {
    throw new Error("SESSION_SECRET must be at least 24 characters");
  }
  return secret;
}

function createSignature(adminId: string, secret: string) {
  return createHmac("sha256", secret).update(adminId).digest("base64url");
}

export function signSessionValue(adminId: string, secret = getSecret()) {
  return `${adminId}.${createSignature(adminId, secret)}`;
}

export function verifySessionValue(value: string | undefined | null, secret = getSecret()) {
  if (!value) return null;

  const separator = value.lastIndexOf(".");
  if (separator <= 0 || separator === value.length - 1) return null;

  const adminId = value.slice(0, separator);
  const signature = value.slice(separator + 1);
  const expectedSignature = createSignature(adminId, secret);

  try {
    const signatureBuffer = Buffer.from(signature, "base64url");
    const expectedBuffer = Buffer.from(expectedSignature, "base64url");
    if (signatureBuffer.length !== expectedBuffer.length) return null;
    return timingSafeEqual(signatureBuffer, expectedBuffer) ? adminId : null;
  } catch {
    return null;
  }
}

export async function authenticateAdmin(username: string, password: string) {
  const administrator = await prisma.administrator.findUnique({
    where: { username }
  });

  if (!administrator) return null;

  const isValidPassword = await bcrypt.compare(password, administrator.passwordHash);
  return isValidPassword ? administrator : null;
}

export async function setAdminSession(adminId: string) {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, signSessionValue(adminId), sessionCookieOptions());
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, "", {
    ...sessionCookieOptions(),
    maxAge: 0
  });
}

export async function requireAdmin() {
  const cookieStore = await cookies();
  const adminId = verifySessionValue(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);

  if (!adminId) {
    redirect("/admin/login");
  }

  return adminId;
}
