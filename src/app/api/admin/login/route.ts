import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import {
  ADMIN_COOKIE,
  createLocalSessionToken,
  localCookieOptions,
  verifyLocalCredentials,
} from "@/lib/admin/auth";
import { isSupabaseReachable, resetBackendProbeCache } from "@/lib/backend";

export async function POST(request: Request) {
  let body: { email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; password?: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, error: "درخواست نامعتبر است." },
      { status: 400 },
    );
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) {
    return NextResponse.json(
      { ok: false, error: "ایمیل و رمز عبور را وارد کنید." },
      { status: 400 },
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const pendingCookies: Array<{
    name: string;
    value: string;
    options?: Record<string, unknown>;
  }> = [];

  if (url && key && (await isSupabaseReachable())) {
    try {
      const supabase = createServerClient(url, key, {
        cookies: {
          getAll() {
            return [];
          },
          setAll(cookiesToSet) {
            pendingCookies.push(...cookiesToSet);
          },
        },
      });
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (!error && data.user) {
        const { data: adminRow } = await supabase
          .from("admin_users")
          .select("role")
          .eq("user_id", data.user.id)
          .maybeSingle();
        if (adminRow) {
          const response = NextResponse.json({
            ok: true,
            mode: "supabase",
            email: data.user.email,
          });
          for (const cookie of pendingCookies) {
            response.cookies.set(cookie.name, cookie.value, cookie.options);
          }
          return response;
        }
        // Valid Supabase user without admin membership: fall through and try
        // local demo credentials before rejecting.
      }
    } catch (error) {
      console.error("Supabase sign-in failed:", error);
      resetBackendProbeCache();
    }
  }

  if (verifyLocalCredentials(email, password)) {
    const response = NextResponse.json({
      ok: true,
      mode: "local",
      email: email.trim(),
    });
    const options = localCookieOptions();
    response.cookies.set(options.name, createLocalSessionToken(email.trim()), {
      httpOnly: options.httpOnly,
      sameSite: options.sameSite,
      secure: options.secure,
      path: options.path,
      maxAge: options.maxAge,
    });
    return response;
  }

  const response = NextResponse.json(
    { ok: false, error: "ایمیل یا رمز عبور اشتباه است." },
    { status: 401 },
  );
  // Clear any stale local cookie on a failed attempt.
  response.cookies.set(ADMIN_COOKIE, "", { path: "/", maxAge: 0 });
  return response;
}
