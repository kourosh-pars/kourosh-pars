import { NextResponse } from "next/server";
import { ADMIN_COOKIE } from "@/lib/admin/auth";
import { createSupabaseCookieClient } from "@/lib/supabase/auth-server";

export async function POST() {
  try {
    const supabase = await createSupabaseCookieClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  } catch {
    // Supabase unreachable — local cookie still gets cleared below.
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, "", { path: "/", maxAge: 0 });
  return response;
}
