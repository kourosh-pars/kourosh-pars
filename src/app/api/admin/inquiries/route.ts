import { NextResponse } from "next/server";
import { adminBackendMode, getAdminSession } from "@/lib/admin/auth";
import { listInquiriesForAdmin } from "@/lib/data/server";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "احراز هویت نشده است." },
      { status: 401 },
    );
  }
  const mode = await adminBackendMode(session);
  const inquiries = await listInquiriesForAdmin(mode);
  return NextResponse.json({ ok: true, inquiries, source: mode });
}
