import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { createHmac, timingSafeEqual } from "node:crypto";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const ADMIN_COOKIE = "kp_admin_session";

function verifyLocalToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [emailPart, expiresPart, signature] = parts;
  const secret =
    process.env.ADMIN_SESSION_SECRET ||
    "kourosh-pars-local-dev-secret-change-me";
  const expected = createHmac("sha256", secret)
    .update(`${emailPart}.${expiresPart}`)
    .digest("hex");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const expires = Number(expiresPart);
  if (!Number.isFinite(expires) || expires < Date.now()) return null;
  try {
    return Buffer.from(emailPart, "base64url").toString("utf8") || null;
  } catch {
    return null;
  }
}

/** Next.js 16 proxy (renamed from middleware). Protects /admin routes. */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const { pathname } = request.nextUrl;

  // Local demo admin session (signed HttpOnly cookie) is accepted as-is.
  const hasLocalSession = Boolean(
    verifyLocalToken(request.cookies.get(ADMIN_COOKIE)?.value),
  );
  if (hasLocalSession) {
    if (pathname === "/admin/login") {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/admin";
      redirectUrl.search = "";
      return NextResponse.redirect(redirectUrl);
    }
    return response;
  }

  if (!supabaseUrl || !supabaseKey) {
    if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/admin/login";
      redirectUrl.search = "";
      return NextResponse.redirect(redirectUrl);
    }
    return response;
  }

  // Create a Supabase client wired to the request/response cookies so the
  // refreshed session token is written back to the browser.
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  // IMPORTANT: use getUser() (validates with the auth server) instead of
  // getSession() which trusts the JWT without verification.
  let user = null;
  try {
    const result = await supabase.auth.getUser();
    user = result.data.user;
  } catch {
    // Supabase unreachable (e.g. local dev without Docker): treat as guest.
    user = null;
  }

  // Unauthenticated visitors on admin pages (other than the login page)
  // are redirected to the login page.
  if (!user && pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/admin/login";
    redirectUrl.search = "";
    return NextResponse.redirect(redirectUrl);
  }

  // Authenticated users on the login page go straight to the dashboard.
  if (user && pathname === "/admin/login") {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/admin";
    redirectUrl.search = "";
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}

/** Only run on admin paths (plus keep static assets out). */
export const config = {
  matcher: ["/admin/:path*"],
};
