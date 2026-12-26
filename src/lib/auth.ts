import { createHash, timingSafeEqual } from "node:crypto";
import { errors, jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = process.env.NODE_ENV === "production" ? "__Host-azta-session" : "azta-session";

function sessionSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 bytes");
  }
  return new TextEncoder().encode(secret);
}

function sitePassword(): string {
  const password = process.env.SITE_PASSWORD;
  if (!password || password.length < 16 || password.length > 512) {
    throw new Error("SITE_PASSWORD must contain 16 to 512 characters");
  }
  return password;
}

export function validateAuthConfiguration(): void {
  sitePassword();
  sessionSecret();
}

export function validPassword(input: string): boolean {
  const expected = createHash("sha256").update(sitePassword()).digest();
  const received = createHash("sha256").update(input).digest();
  return timingSafeEqual(expected, received);
}

export async function isAuthenticated(): Promise<boolean> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token || token.length > 2048) return false;
  try {
    await jwtVerify(token, sessionSecret(), {
      algorithms: ["HS256"],
      issuer: "azta",
      audience: "azta-session",
      requiredClaims: ["iat", "exp"],
    });
    return true;
  } catch (error) {
    if (error instanceof errors.JOSEError) return false;
    throw error;
  }
}

export async function createSession(): Promise<void> {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer("azta")
    .setAudience("azta-session")
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(sessionSecret());
  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

export async function deleteSession(): Promise<void> {
  (await cookies()).set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
