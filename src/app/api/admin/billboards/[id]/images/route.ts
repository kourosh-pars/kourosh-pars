import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminBackendMode, getAdminSession } from "@/lib/admin/auth";
import {
  ServerDataError,
  upsertBillboardImageRecord,
} from "@/lib/data/server";
import {
  parseImageKind,
  sanitizeAlt,
  sanitizeImageUrl,
} from "@/lib/data/validate";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "احراز هویت نشده است." },
      { status: 401 },
    );
  }
  const { id } = await context.params;

  let kindRaw: unknown;
  let file: File | null = null;
  let urlRaw: unknown = undefined;
  let altRaw: unknown = undefined;

  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      kindRaw = form.get("kind");
      const maybeFile = form.get("file");
      if (maybeFile instanceof File && maybeFile.size > 0) file = maybeFile;
      if (form.has("url")) urlRaw = form.get("url");
      if (form.has("alt")) altRaw = form.get("alt");
    } else {
      const body = (await request.json()) as Record<string, unknown>;
      kindRaw = body.kind;
      if ("url" in body) urlRaw = body.url;
      if ("alt" in body) altRaw = body.alt;
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: "درخواست نامعتبر است." },
      { status: 400 },
    );
  }

  const kind = parseImageKind(kindRaw);
  if (!kind) {
    return NextResponse.json(
      { ok: false, error: "نوع تصویر نامعتبر است." },
      { status: 400 },
    );
  }

  let url: string | null | undefined = undefined;
  if (urlRaw !== undefined) {
    const sanitized = sanitizeImageUrl(urlRaw);
    if (sanitized && typeof sanitized === "object" && "error" in sanitized) {
      return NextResponse.json(
        { ok: false, error: sanitized.error },
        { status: 400 },
      );
    }
    url = sanitized as string | null;
  }

  if (!file && url === undefined && altRaw === undefined) {
    return NextResponse.json(
      { ok: false, error: "فایل تصویر یا نشانی تصویر را مشخص کنید." },
      { status: 400 },
    );
  }

  try {
    const mode = await adminBackendMode(session);
    const alt = altRaw === undefined ? undefined : sanitizeAlt(altRaw, "");
    const billboard = await upsertBillboardImageRecord(mode, id, {
      kind,
      file,
      url,
      alt: alt === undefined ? undefined : alt || undefined,
    });
    revalidatePath("/");
    return NextResponse.json({ ok: true, billboard });
  } catch (error) {
    if (error instanceof ServerDataError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.status },
      );
    }
    console.error("Image upload failed:", error);
    return NextResponse.json(
      { ok: false, error: "ذخیره تصویر انجام نشد." },
      { status: 500 },
    );
  }
}
