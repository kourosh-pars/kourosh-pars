import { NextResponse } from "next/server";
import { adminBackendMode, getAdminSession } from "@/lib/admin/auth";
import { deleteInquiryRecord } from "@/lib/data/server";

type Context = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "احراز هویت نشده است." },
      { status: 401 },
    );
  }
  const { id } = await context.params;
  try {
    const mode = await adminBackendMode(session);
    await deleteInquiryRecord(mode, id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete inquiry failed:", error);
    return NextResponse.json(
      { ok: false, error: "حذف درخواست انجام نشد." },
      { status: 500 },
    );
  }
}
