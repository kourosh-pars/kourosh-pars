import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminBackendMode, getAdminSession } from "@/lib/admin/auth";
import {
  ServerDataError,
  createBillboardRecord,
  listBillboardsForAdmin,
} from "@/lib/data/server";
import { parseBillboardPatch } from "@/lib/data/validate";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "احراز هویت نشده است." },
      { status: 401 },
    );
  }
  const mode = await adminBackendMode(session);
  const { billboards, source } = await listBillboardsForAdmin(mode);
  return NextResponse.json({ ok: true, billboards, source });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "احراز هویت نشده است." },
      { status: 401 },
    );
  }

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
  if (!parsed.value.code) {
    return NextResponse.json(
      { ok: false, error: "کد تابلو الزامی است." },
      { status: 400 },
    );
  }
  if (!parsed.value.title) {
    return NextResponse.json(
      { ok: false, error: "عنوان تابلو الزامی است." },
      { status: 400 },
    );
  }

  try {
    const mode = await adminBackendMode(session);
    const billboard = await createBillboardRecord(mode, parsed.value);
    revalidatePath("/");
    return NextResponse.json({ ok: true, billboard }, { status: 201 });
  } catch (error) {
    if (error instanceof ServerDataError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.status },
      );
    }
    console.error("Create billboard failed:", error);
    return NextResponse.json(
      { ok: false, error: "ثبت تابلو انجام نشد." },
      { status: 500 },
    );
  }
}
