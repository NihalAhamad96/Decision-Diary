import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const ACCESS_SECRET = new TextEncoder().encode(
  process.env.JWT_ACCESS_SECRET || "default-access-secret-min-32-characters-long"
);
const REFRESH_SECRET = new TextEncoder().encode(
  process.env.JWT_REFRESH_SECRET || "default-refresh-secret-min-32-characters-long"
);
const ACCESS_EXPIRY = process.env.JWT_ACCESS_EXPIRY || "15m";
const REFRESH_EXPIRY = process.env.JWT_REFRESH_EXPIRY || "7d";

const ACCESS_COOKIE = "thinktrace_access";
const REFRESH_COOKIE = "thinktrace_refresh";

export interface TokenPayload {
  userId: string;
  email: string;
  type: "access" | "refresh";
}

export async function createAccessToken(payload: Omit<TokenPayload, "type">): Promise<string> {
  return new SignJWT({ ...payload, type: "access" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(ACCESS_EXPIRY)
    .sign(ACCESS_SECRET);
}

export async function createRefreshToken(payload: Omit<TokenPayload, "type">): Promise<string> {
  return new SignJWT({ ...payload, type: "refresh" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(REFRESH_EXPIRY)
    .sign(REFRESH_SECRET);
}

export async function verifyAccessToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, ACCESS_SECRET);
    if (payload.type !== "access") return null;
    return { userId: payload.userId as string, email: payload.email as string, type: "access" };
  } catch {
    return null;
  }
}

export async function verifyRefreshToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, REFRESH_SECRET);
    if (payload.type !== "refresh") return null;
    return { userId: payload.userId as string, email: payload.email as string, type: "refresh" };
  } catch {
    return null;
  }
}

export async function setAuthCookies(access: string, refresh: string): Promise<void> {
  const cookieStore = await cookies();
  const isProd = process.env.NODE_ENV === "production";
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const domain = new URL(baseUrl).hostname === "localhost" ? undefined : new URL(baseUrl).hostname;

  cookieStore.set(ACCESS_COOKIE, access, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 15, // 15 min
    ...(domain && { domain }),
  });
  cookieStore.set(REFRESH_COOKIE, refresh, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    ...(domain && { domain }),
  });
}

export async function clearAuthCookies(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
}

export async function getAccessToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(ACCESS_COOKIE)?.value;
}

export async function getRefreshToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(REFRESH_COOKIE)?.value;
}

export async function getSession(): Promise<{ userId: string; email: string } | null> {
  const access = await getAccessToken();
  if (access) {
    const payload = await verifyAccessToken(access);
    if (payload) return { userId: payload.userId, email: payload.email };
  }
  const refresh = await getRefreshToken();
  if (!refresh) return null;
  const payload = await verifyRefreshToken(refresh);
  if (!payload) return null;
  const newAccess = await createAccessToken({ userId: payload.userId, email: payload.email });
  const newRefresh = await createRefreshToken({ userId: payload.userId, email: payload.email });
  await setAuthCookies(newAccess, newRefresh);
  return { userId: payload.userId, email: payload.email };
}
