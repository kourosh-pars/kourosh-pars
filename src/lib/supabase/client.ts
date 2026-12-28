import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser-side Supabase client for sign-in & sign-out (used by admin login page).
 */
export function createSupabaseBrowserClient(): ReturnType<typeof createBrowserClient> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  if (!url || !key) return null;
  return createBrowserClient(url, key);
}
