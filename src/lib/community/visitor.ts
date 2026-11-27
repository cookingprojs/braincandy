import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";

/**
 * Anonymous visitor identity for likes and comments. No account and no personal data: a
 * random ID in a cookie. It is created the first time a visitor likes or comments.
 */
const COOKIE = "bc-visitor";
const ONE_YEAR = 60 * 60 * 24 * 365;
const VALID = /^[0-9a-f-]{36}$/;

export async function readVisitor(): Promise<string | null> {
  const value = (await cookies()).get(COOKIE)?.value;
  return value && VALID.test(value) ? value : null;
}

/** The visitor ID, creating one if needed. Call only from route handlers, which can set cookies. */
export async function ensureVisitor(): Promise<string> {
  const existing = await readVisitor();
  if (existing) return existing;
  const id = randomUUID();
  (await cookies()).set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: ONE_YEAR,
    path: "/",
  });
  return id;
}
