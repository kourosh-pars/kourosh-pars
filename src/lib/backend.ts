import "server-only";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export type BackendMode = "supabase" | "local";

let probeCache: { value: boolean; at: number } | null = null;

/**
 * Checks whether the configured Supabase instance is reachable. Result is
 * cached briefly so pages don't pay the connection timeout on every read.
 */
export async function isSupabaseReachable(force = false): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return false;

  const now = Date.now();
  if (!force && probeCache && now - probeCache.at < 10_000) {
    return probeCache.value;
  }

  let reachable = false;
  try {
    const timeout = new Promise<never>((_, reject) => {
      const timer = setTimeout(() => reject(new Error("timeout")), 2000);
      // Don't keep the process alive because of the probe timer.
      if (typeof timer === "object" && "unref" in timer) timer.unref();
    });
    const query = supabase
      .from("billboards")
      .select("id")
      .limit(1)
      .abortSignal(AbortSignal.timeout(2000));
    const result = await Promise.race([query, timeout]);
    const error = (result as { error?: { message?: string } | null }).error;
    // A missing table / permission error still means the server answered.
    reachable = !error || !/fetch failed|ECONNREFUSED|ENOTFOUND|timeout/i.test(
      error.message ?? "",
    );
  } catch {
    reachable = false;
  }

  probeCache = { value: reachable, at: now };
  return reachable;
}

export async function resolveBackendMode(): Promise<BackendMode> {
  return (await isSupabaseReachable()) ? "supabase" : "local";
}

export function resetBackendProbeCache() {
  probeCache = null;
}
