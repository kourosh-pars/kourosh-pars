import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminBackendMode, getAdminSession } from "@/lib/admin/auth";
import {
  ServerDataError,
  deleteBillboardRecord,
  updateBillboardRecord,
} from "@/lib/data/server";
import { parseBillboardPatch } from "@/lib/data/validate";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "احراز هویت نشده است." },
      { status: 401 },
    );
  }
  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "درخواست نامعتبر است." },
      { status: 400 },
    );
  }

  const parsed = parseBillboardPatch(body);
  if (!parsed.ok) {
    return NextResponse.json(
      { ok: false, error: parsed.error },
      { status: 400 },
    );
  }

  try {
    const mode = await adminBackendMode(session);
    const billboard = await updateBillboardRecord(mode, id, parsed.value);
    revalidatePath("/");
    return NextResponse.json({ ok: true, billboard });
  } catch (error) {
    if (error instanceof ServerDataError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.status },
      );
    }
    console.error("Update billboard failed:", error);
    return NextResponse.json(
      { ok: false, error: "به‌روزرسانی تابلو انجام نشد." },
      { status: 500 },
    );
  }
}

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
    await deleteBillboardRecord(mode, id);
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ServerDataError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.status },
      );
    }
    console.error("Delete billboard failed:", error);
    return NextResponse.json(
      { ok: false, error: "حذف تابلو انجام نشد." },
      { status: 500 },
    );
  }
}
