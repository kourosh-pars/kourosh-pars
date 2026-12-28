import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { resolveBackendMode } from "@/lib/backend";

export async function GET() {
  const [session, backend] = await Promise.all([
    getAdminSession(),
    resolveBackendMode(),
  ]);
  return NextResponse.json({
    authenticated: Boolean(session),
    email: session?.email ?? null,
    mode: session?.mode ?? null,
    role: session?.role ?? null,
    backend,
  });
}
