import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  isSupabaseReachable,
  resolveBackendMode,
  type BackendMode,
} from "@/lib/backend";
import { createSupabaseCookieClient } from "@/lib/supabase/auth-server";
import type { AdminSession } from "@/lib/types";

export const ADMIN_COOKIE = "kp_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

/** Demo credentials used only when Supabase is not reachable/configured. */
export const LOCAL_ADMIN_EMAIL =
  process.env.ADMIN_EMAIL?.trim() || "admin@kouroshpars.ir";
export const LOCAL_ADMIN_PASSWORD =
  process.env.ADMIN_PASSWORD?.trim() || "kourosh1404";

export const IS_DEFAULT_LOCAL_ADMIN =
  !process.env.ADMIN_EMAIL && !process.env.ADMIN_PASSWORD;

function sessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    "kourosh-pars-local-dev-secret-change-me"
  );
}

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function encodeLocalToken(email: string): string {
  const expires = Date.now() + SESSION_TTL_SECONDS * 1000;
  const payload = `${Buffer.from(email).toString("base64url")}.${expires}`;
  return `${payload}.${sign(payload)}`;
}

function decodeLocalToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [emailPart, expiresPart, signature] = parts;
  const payload = `${emailPart}.${expiresPart}`;
  if (!safeEqual(signature, sign(payload))) return null;
  const expires = Number(expiresPart);
  if (!Number.isFinite(expires) || expires < Date.now()) return null;
  try {
    const email = Buffer.from(emailPart, "base64url").toString("utf8");
    return email || null;
  } catch {
    return null;
  }
}

export function verifyLocalCredentials(
  email: string,
  password: string,
): boolean {
  const emailOk =
    email.trim().toLowerCase() === LOCAL_ADMIN_EMAIL.trim().toLowerCase();
  const passOk = safeEqual(password, LOCAL_ADMIN_PASSWORD);
  return emailOk && passOk;
}

export function localCookieOptions() {
  return {
    name: ADMIN_COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function createLocalSessionToken(email: string): string {
  return encodeLocalToken(email);
}

/** Reads the admin session from Supabase auth cookies or the local cookie. */
export async function getAdminSession(): Promise<AdminSession | null> {
  // 1) Supabase auth session (when the instance is reachable).
  if (await isSupabaseReachable()) {
    try {
      const supabase = await createSupabaseCookieClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          const { data: adminRow } = await supabase
            .from("admin_users")
            .select("role")
            .eq("user_id", user.id)
            .maybeSingle();
          if (adminRow) {
            return {
              mode: "supabase",
              email: user.email ?? "admin",
              userId: user.id,
              role: (adminRow as { role?: string }).role ?? "admin",
            };
          }
        }
      }
    } catch {
      // fall through to local session
    }
  }

  // 2) Local signed cookie session.
  const store = await cookies();
  const email = decodeLocalToken(store.get(ADMIN_COOKIE)?.value);
  if (email) {
    return { mode: "local", email, role: "admin" };
  }
  return null;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  return (await getAdminSession()) !== null;
}

/** Backend to use for admin mutations, following the session mode. */
export async function adminBackendMode(
  session: AdminSession,
): Promise<BackendMode> {
  if (session.mode === "supabase" && (await isSupabaseReachable())) {
    return "supabase";
  }
  return "local";
}

export async function currentPublicMode(): Promise<BackendMode> {
  return resolveBackendMode();
}

export const LOCAL_ADMIN_HINT = {
  email: LOCAL_ADMIN_EMAIL,
  password: IS_DEFAULT_LOCAL_ADMIN ? LOCAL_ADMIN_PASSWORD : undefined,
};

/** Server-component guard: redirects visitors without an admin session. */
export async function requireAdminPage(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
