import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "arun_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;
const TOKEN_VERSION = 1;

type SessionPayload = {
  v: number;
  iat: number;
  exp: number;
};

function getAdminPassword(): string | null {
  const value = process.env.ADMIN_PASSWORD;
  return value && value.trim().length > 0 ? value : null;
}

function getSessionSecret(): string | null {
  const value = process.env.ADMIN_SESSION_SECRET;
  return value && value.length >= 32 ? value : null;
}

export function getAuthConfigurationError(): string | null {
  if (!getAdminPassword()) {
    return "ADMIN_PASSWORD is not set. Add a strong admin password to the environment.";
  }
  if (!getSessionSecret()) {
    return "ADMIN_SESSION_SECRET must be set to at least 32 characters.";
  }
  return null;
}

function secureEqual(left: string, right: string): boolean {
  const leftHash = createHash("sha256").update(left).digest();
  const rightHash = createHash("sha256").update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
}

export function verifyAdminPassword(candidate: string): boolean {
  const password = getAdminPassword();
  if (!password) return false;
  return secureEqual(candidate, password);
}

function signPayload(payload: string): string {
  const secret = getSessionSecret();
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not configured.");
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function createToken(): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    v: TOKEN_VERSION,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${encoded}.${signPayload(encoded)}`;
}

function verifyToken(token: string): boolean {
  if (!token || token.length > 2_048) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [encoded, signature] = parts;
  const expected = signPayload(encoded);
  const submittedBuffer = Buffer.from(signature, "utf8");
  const expectedBuffer = Buffer.from(expected, "utf8");

  if (submittedBuffer.length !== expectedBuffer.length) return false;
  if (!timingSafeEqual(submittedBuffer, expectedBuffer)) return false;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as Partial<SessionPayload>;

    if (payload.v !== TOKEN_VERSION) return false;
    if (typeof payload.iat !== "number" || typeof payload.exp !== "number") return false;

    const now = Math.floor(Date.now() / 1000);
    if (payload.exp <= now) return false;
    if (payload.iat > now + 60) return false;

    return true;
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  if (getAuthConfigurationError()) return false;

  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;

  return verifyToken(token);
}

export async function createAdminSession(): Promise<void> {
  if (getAuthConfigurationError()) {
    throw new Error("Admin authentication is not configured.");
  }

  const cookieStore = await cookies();
  cookieStore.set({
    name: COOKIE_NAME,
    value: createToken(),
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export const ADMIN_SESSION_COOKIE_NAME = COOKIE_NAME;
