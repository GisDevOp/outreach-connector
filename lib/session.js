import { SignJWT, jwtVerify } from "jose";

// Edge-safe session token helpers (no DB, no next/headers) so they can run in middleware.

const SECRET = process.env.AUTH_SECRET || "dev-insecure-secret-change-me";
const key = new TextEncoder().encode(SECRET);

export const SESSION_COOKIE = "oc_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export async function signSession(payload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(key);
}

export async function verifySession(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key);
    return payload;
  } catch {
    return null;
  }
}

export const SESSION_MAX_AGE = MAX_AGE_SECONDS;
