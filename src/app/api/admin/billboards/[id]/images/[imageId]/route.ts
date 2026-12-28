import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminBackendMode, getAdminSession } from "@/lib/admin/auth";
import {
  ServerDataError,
  deleteBillboardImageRecord,
} from "@/lib/data/server";

type Context = { params: Promise<{ id: string; imageId: string }> };

export async function DELETE(_request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "احراز هویت نشده است." },
      { status: 401 },
    );
  }
  const { id, imageId } = await context.params;
  try {
    const mode = await adminBackendMode(session);
    const billboard = await deleteBillboardImageRecord(mode, id, imageId);
    revalidatePath("/");
    return NextResponse.json({ ok: true, billboard });
  } catch (error) {
    if (error instanceof ServerDataError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.status },
      );
    }
    console.error("Delete image failed:", error);
    return NextResponse.json(
      { ok: false, error: "حذف تصویر انجام نشد." },
      { status: 500 },
    );
  }
}
