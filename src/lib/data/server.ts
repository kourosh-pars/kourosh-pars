import "server-only";

import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { isSupabaseReachable } from "@/lib/backend";
import { geoToLegacyMap } from "@/lib/map";
import {
  LOCAL_UPLOADS_DIR,
  mutateLocalDb,
  readLocalDb,
  removeLocalUpload,
  type LocalDb,
} from "@/lib/data/local-store";
import {
  BILLBOARD_SELECT,
  fieldsToRow,
  rowToBillboard,
  rowToImage,
  rowToInquiry,
  type BillboardRow,
  type ImageRow,
  type InquiryRow,
} from "@/lib/data/mappers";
import type { Billboard, BillboardImageKind, InquiryRecord } from "@/lib/types";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseCookieClient } from "@/lib/supabase/auth-server";
import type { SupabaseClient } from "@supabase/supabase-js";

export type DataSourceName = "supabase" | "local";

const STORAGE_BUCKET = "billboard-photos";
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

export class ServerDataError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}


/** Admin-scoped client that carries the signed-in Supabase user cookie. */
async function getAdminSupabaseClient(): Promise<SupabaseClient | null> {
  try {
    const scoped = await createSupabaseCookieClient();
    if (scoped) return scoped;
  } catch {
    // no request cookie context — fall through
  }
  return getSupabaseServerClient();
}

function sortBillboards(list: Billboard[]): Billboard[] {
  return [...list].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.code.localeCompare(b.code);
  });
}

async function fetchSupabaseBillboards(
  supabase: SupabaseClient,
): Promise<Billboard[]> {
  const [billboardsRes, imagesRes] = await Promise.all([
    supabase
      .from("billboards")
      .select(BILLBOARD_SELECT)
      .order("sort_order", { ascending: true }),
    supabase
      .from("billboard_images")
      .select("id, billboard_id, kind, url, alt, sort_order")
      .order("sort_order", { ascending: true }),
  ]);
  if (billboardsRes.error) throw billboardsRes.error;
  if (imagesRes.error) throw imagesRes.error;

  const imagesByBillboard = new Map<string, Billboard["images"]>();
  for (const row of (imagesRes.data ?? []) as ImageRow[]) {
    const list = imagesByBillboard.get(row.billboard_id) ?? [];
    list.push(rowToImage(row));
    imagesByBillboard.set(row.billboard_id, list);
  }

  return ((billboardsRes.data ?? []) as BillboardRow[]).map((row) =>
    rowToBillboard(row, imagesByBillboard.get(row.id) ?? []),
  );
}

async function fetchSupabaseBillboard(
  supabase: SupabaseClient,
  id: string,
): Promise<Billboard | null> {
  const { data: row, error } = await supabase
    .from("billboards")
    .select(BILLBOARD_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!row) return null;
  const { data: images, error: imgError } = await supabase
    .from("billboard_images")
    .select("id, billboard_id, kind, url, alt, sort_order")
    .eq("billboard_id", id)
    .order("sort_order", { ascending: true });
  if (imgError) throw imgError;
  return rowToBillboard(
    row as BillboardRow,
    ((images ?? []) as ImageRow[]).map(rowToImage),
  );
}

/**
 * Public read used by the storefront. Supabase first (when reachable and
 * populated), otherwise the local JSON store (seeded from sample data).
 */
export async function getBillboardsPublic(): Promise<{
  billboards: Billboard[];
  source: "supabase" | "local" | "sample";
}> {
  if (await isSupabaseReachable()) {
    const supabase = getSupabaseServerClient();
    if (supabase) {
      try {
        const billboards = await fetchSupabaseBillboards(supabase);
        if (billboards.length > 0) {
          return { billboards, source: "supabase" };
        }
      } catch (error) {
        console.error("Supabase billboard read failed, using local store:", error);
      }
    }
  }
  const db = await readLocalDb();
  if (db.billboards.length > 0) {
    return { billboards: sortBillboards(db.billboards), source: "local" };
  }
  return { billboards: sortBillboards(db.billboards), source: "sample" };
}

export async function listBillboardsForAdmin(
  mode: DataSourceName,
): Promise<{ billboards: Billboard[]; source: "supabase" | "local" }> {
  if (mode === "supabase") {
    const supabase = await getAdminSupabaseClient();
    if (supabase) {
      try {
        const billboards = await fetchSupabaseBillboards(supabase);
        return { billboards, source: "supabase" };
      } catch (error) {
        console.error("Supabase admin list failed, using local store:", error);
      }
    }
  }
  const db = await readLocalDb();
  return { billboards: sortBillboards(db.billboards), source: "local" };
}

function buildNewBillboard(
  db: LocalDb,
  id: string,
  fields: Partial<Billboard>,
): Billboard {
  const sortOrder =
    fields.sortOrder ??
    (db.billboards.reduce((max, b) => Math.max(max, b.sortOrder), 0) + 1);
  const lat = fields.lat ?? 29.628;
  const lng = fields.lng ?? 52.545;
  const legacy = geoToLegacyMap(lat, lng);
  const base: Billboard = {
    id,
    code: fields.code ?? `KP-${String(sortOrder).padStart(2, "0")}`,
    title: fields.title ?? "تابلوی جدید",
    locationName: fields.locationName ?? "موقعیت جدید",
    address: fields.address ?? "شیراز",
    lat,
    lng,
    mapX: fields.mapX ?? legacy.mapX,
    mapY: fields.mapY ?? legacy.mapY,
    status: fields.status ?? "available",
    widthM: fields.widthM ?? 8,
    heightM: fields.heightM ?? 3,
    type: fields.type ?? "بیلبورد شهری",
    period: fields.period ?? "۳۰ روز",
    priceLabel: fields.priceLabel ?? "استعلام قیمت",
    trafficLabel: fields.trafficLabel ?? "",
    description: fields.description ?? "",
    isSample: fields.isSample ?? false,
    featured: fields.featured ?? false,
    sortOrder,
    artVariant: fields.artVariant ?? 0,
    images: (["main", "front", "side", "context"] as const).map(
      (kind, index) => ({
        id: `${id}-${kind}`,
        billboardId: id,
        kind,
        url: null,
        alt: `نمای ${kind} — ${fields.title ?? "تابلوی جدید"}`,
        sortOrder: index,
      }),
    ),
  };
  return base;
}

function defaultAlt(kind: BillboardImageKind, title: string): string {
  const label =
    kind === "main"
      ? "اصلی"
      : kind === "front"
        ? "روبه‌رو"
        : kind === "side"
          ? "از زاویه کنار"
          : "محیطی";
  return `نمای ${label} — ${title}`;
}

export async function createBillboardRecord(
  mode: DataSourceName,
  input: Partial<Billboard> & { id?: string },
): Promise<Billboard> {
  if (input.code) {
    const code = String(input.code).trim();
    if (!code) throw new ServerDataError("کد تابلو الزامی است.");
    input.code = code;
  }
  if (mode === "supabase") {
    const supabase = await getAdminSupabaseClient();
    if (supabase) {
      const id =
        input.id?.trim() ||
        `bb-${randomUUID().slice(0, 8)}`;
      const { data: maxRow } = await supabase
        .from("billboards")
        .select("sort_order")
        .order("sort_order", { ascending: false })
        .limit(1)
        .maybeSingle();
      const nextSort =
        ((maxRow as { sort_order?: number } | null)?.sort_order ?? 0) + 1;
      const seed = buildNewBillboard(
        { billboards: [], inquiries: [] },
        id,
        { ...input, sortOrder: input.sortOrder ?? nextSort },
      );
      const row = fieldsToRow(seed);
      try {
        const { error } = await supabase
          .from("billboards")
          .insert({ id, ...row });
        if (error) throw error;
        const imageRows = seed.images.map((image) => ({
          id: image.id,
          billboard_id: id,
          kind: image.kind,
          url: image.url,
          alt: image.alt,
          sort_order: image.sortOrder,
        }));
        const { error: imgError } = await supabase
          .from("billboard_images")
          .insert(imageRows);
        if (imgError) throw imgError;
      } catch (error) {
        const message =
          (error as { code?: string; message?: string })?.code === "23505"
            ? "این کد تابلو قبلاً ثبت شده است."
            : (error as Error).message || "ثبت تابلو انجام نشد.";
        throw new ServerDataError(message, 409);
      }
      const created = await fetchSupabaseBillboard(supabase, id);
      if (created) return created;
    }
  }

  return mutateLocalDb((db) => {
    const id = input.id?.trim() || `bb-${randomUUID().slice(0, 8)}`;
    const record = buildNewBillboard(db, id, input);
    if (db.billboards.some((b) => b.code === record.code)) {
      throw new ServerDataError("این کد تابلو قبلاً ثبت شده است.", 409);
    }
    db.billboards.push(record);
    return record;
  });
}

export async function updateBillboardRecord(
  mode: DataSourceName,
  id: string,
  patch: Partial<Billboard>,
): Promise<Billboard> {
  if (mode === "supabase") {
    const supabase = await getAdminSupabaseClient();
    if (supabase) {
      const row = fieldsToRow(patch);
      if (Object.keys(row).length > 0) {
        const { error } = await supabase
          .from("billboards")
          .update(row)
          .eq("id", id);
        if (error) {
          const message =
            (error as { code?: string }).code === "23505"
              ? "این کد تابلو قبلاً ثبت شده است."
              : error.message || "به‌روزرسانی تابلو انجام نشد.";
          throw new ServerDataError(message, 409);
        }
      }
      const updated = await fetchSupabaseBillboard(supabase, id);
      if (!updated) throw new ServerDataError("تابلو یافت نشد.", 404);
      return updated;
    }
  }

  return mutateLocalDb((db) => {
    const target = db.billboards.find((b) => b.id === id);
    if (!target) throw new ServerDataError("تابلو یافت نشد.", 404);
    if (
      patch.code &&
      db.billboards.some((b) => b.id !== id && b.code === patch.code)
    ) {
      throw new ServerDataError("این کد تابلو قبلاً ثبت شده است.", 409);
    }
    Object.assign(target, patch);
    return target;
  });
}

function storagePathFromPublicUrl(url: string | null): string | null {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const index = url.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(url.slice(index + marker.length).split("?")[0]);
}

async function removeUploadedAsset(
  mode: DataSourceName,
  url: string | null | undefined,
) {
  if (!url) return;
  if (mode === "local") {
    await removeLocalUpload(url);
    return;
  }
  const supabase = await getAdminSupabaseClient();
  const storagePath = storagePathFromPublicUrl(url);
  if (supabase && storagePath) {
    await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
  }
}

export async function deleteBillboardRecord(
  mode: DataSourceName,
  id: string,
): Promise<{ images: string[] }> {
  if (mode === "supabase") {
    const supabase = await getAdminSupabaseClient();
    if (supabase) {
      const existing = await fetchSupabaseBillboard(supabase, id);
      if (!existing) throw new ServerDataError("تابلو یافت نشد.", 404);
      const urls = existing.images
        .map((img) => storagePathFromPublicUrl(img.url))
        .filter((v): v is string => Boolean(v));
      if (urls.length > 0) {
        await supabase.storage.from(STORAGE_BUCKET).remove(urls);
      }
      const { error } = await supabase.from("billboards").delete().eq("id", id);
      if (error) throw new ServerDataError(error.message, 500);
      return { images: existing.images.map((img) => img.url ?? "") };
    }
  }

  const removedUrls: string[] = [];
  await mutateLocalDb((db) => {
    const index = db.billboards.findIndex((b) => b.id === id);
    if (index === -1) throw new ServerDataError("تابلو یافت نشد.", 404);
    const [removed] = db.billboards.splice(index, 1);
    for (const image of removed.images) {
      if (image.url) removedUrls.push(image.url);
    }
  });
  for (const url of removedUrls) {
    await removeUploadedAsset(mode, url);
  }
  return { images: removedUrls };
}

export type ImagePayload = {
  kind: BillboardImageKind;
  file?: File | null;
  url?: string | null;
  alt?: string | null;
};

export async function upsertBillboardImageRecord(
  mode: DataSourceName,
  billboardId: string,
  payload: ImagePayload,
): Promise<Billboard> {
  const supabase = mode === "supabase" ? await getAdminSupabaseClient() : null;

  let billboard: Billboard | null = null;
  if (supabase) {
    billboard = await fetchSupabaseBillboard(supabase, billboardId);
  } else {
    const db = await readLocalDb();
    billboard = db.billboards.find((b) => b.id === billboardId) ?? null;
  }
  if (!billboard) throw new ServerDataError("تابلو یافت نشد.", 404);

  const existing =
    billboard.images.find((img) => img.kind === payload.kind) ?? null;
  const alt =
    payload.alt?.trim() ||
    existing?.alt ||
    defaultAlt(payload.kind, billboard.title);

  let nextUrl: string | null | undefined = undefined;

  if (payload.file && payload.file.size > 0) {
    if (payload.file.size > MAX_UPLOAD_BYTES) {
      throw new ServerDataError("حجم تصویر نباید بیشتر از ۸ مگابایت باشد.");
    }
    const ext = MIME_EXT[payload.file.type];
    if (!ext) {
      throw new ServerDataError(
        "فرمت تصویر پشتیبانی نمی‌شود (JPG، PNG، WebP، AVIF یا GIF).",
      );
    }
    const buffer = Buffer.from(await payload.file.arrayBuffer());

    if (supabase) {
      const storagePath = `${billboardId}/${payload.kind}-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(storagePath, buffer, {
          contentType: payload.file.type,
          upsert: true,
        });
      if (uploadError) {
        throw new ServerDataError(
          `آپلود تصویر انجام نشد: ${uploadError.message}`,
          500,
        );
      }
      const { data: publicUrl } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(storagePath);
      nextUrl = publicUrl.publicUrl;
    } else {
      await fs.mkdir(LOCAL_UPLOADS_DIR, { recursive: true });
      const filename = `${billboardId}-${payload.kind}-${Date.now()}-${randomUUID().slice(0, 6)}.${ext}`;
      await fs.writeFile(path.join(LOCAL_UPLOADS_DIR, filename), buffer);
      nextUrl = `/api/media/${filename}`;
    }
  } else if (payload.url !== undefined) {
    nextUrl = payload.url;
  }

  const previousUrl = existing?.url ?? null;

  if (supabase) {
    const urlToStore = nextUrl === undefined ? previousUrl : nextUrl;
    if (existing) {
      const { error } = await supabase
        .from("billboard_images")
        .update({ url: urlToStore, alt })
        .eq("id", existing.id);
      if (error) throw new ServerDataError(error.message, 500);
    } else {
      const id = `${billboardId}-${payload.kind}`;
      const { error } = await supabase.from("billboard_images").insert({
        id,
        billboard_id: billboardId,
        kind: payload.kind,
        url: urlToStore,
        alt,
        sort_order: ["main", "front", "side", "context"].indexOf(payload.kind),
      });
      if (error) throw new ServerDataError(error.message, 500);
    }
    if (previousUrl && previousUrl !== urlToStore) {
      const oldPath = storagePathFromPublicUrl(previousUrl);
      if (oldPath) {
        await supabase.storage.from(STORAGE_BUCKET).remove([oldPath]);
      }
    }
    const updated = await fetchSupabaseBillboard(supabase, billboardId);
    if (!updated) throw new ServerDataError("تابلو یافت نشد.", 404);
    return updated;
  }

  const updated = await mutateLocalDb((db) => {
    const target = db.billboards.find((b) => b.id === billboardId);
    if (!target) throw new ServerDataError("تابلو یافت نشد.", 404);
    const image = target.images.find((img) => img.kind === payload.kind);
    const urlToStore = nextUrl === undefined ? previousUrl : nextUrl;
    if (image) {
      image.url = urlToStore;
      image.alt = alt;
    } else {
      target.images.push({
        id: `${billboardId}-${payload.kind}`,
        billboardId,
        kind: payload.kind,
        url: urlToStore,
        alt,
        sortOrder: ["main", "front", "side", "context"].indexOf(payload.kind),
      });
    }
    return target;
  });
  if (previousUrl && previousUrl !== (nextUrl === undefined ? previousUrl : nextUrl)) {
    await removeLocalUpload(previousUrl);
  }
  return updated;
}

export async function deleteBillboardImageRecord(
  mode: DataSourceName,
  billboardId: string,
  imageId: string,
): Promise<Billboard> {
  if (mode === "supabase") {
    const supabase = await getAdminSupabaseClient();
    if (supabase) {
      const existing = await fetchSupabaseBillboard(supabase, billboardId);
      if (!existing) throw new ServerDataError("تابلو یافت نشد.", 404);
      const image = existing.images.find((img) => img.id === imageId);
      if (!image) throw new ServerDataError("تصویر یافت نشد.", 404);
      const storagePath = storagePathFromPublicUrl(image.url);
      const { error } = await supabase
        .from("billboard_images")
        .delete()
        .eq("id", imageId)
        .eq("billboard_id", billboardId);
      if (error) throw new ServerDataError(error.message, 500);
      if (storagePath) {
        await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
      }
      const updated = await fetchSupabaseBillboard(supabase, billboardId);
      if (!updated) throw new ServerDataError("تابلو یافت نشد.", 404);
      return updated;
    }
  }

  let removedUrl: string | null = null;
  const updated = await mutateLocalDb((db) => {
    const target = db.billboards.find((b) => b.id === billboardId);
    if (!target) throw new ServerDataError("تابلو یافت نشد.", 404);
    const index = target.images.findIndex((img) => img.id === imageId);
    if (index === -1) throw new ServerDataError("تصویر یافت نشد.", 404);
    removedUrl = target.images[index].url;
    target.images.splice(index, 1);
    return target;
  });
  await removeLocalUpload(removedUrl);
  return updated;
}

/* ------------------------------- Inquiries ------------------------------- */

export async function createInquiryRecord(input: {
  name: string;
  phone: string;
  company: string;
  service: string;
  billboardCode: string;
  message: string;
}): Promise<{ source: "supabase" | "local" }> {
  if (await isSupabaseReachable()) {
    const supabase = await getAdminSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from("inquiries").insert({
        name: input.name,
        phone: input.phone,
        company: input.company || null,
        service: input.service || null,
        billboard_code: input.billboardCode || null,
        message: input.message || null,
      });
      if (!error) return { source: "supabase" };
      console.error("Failed to insert inquiry in Supabase:", error);
    }
  }
  const record: InquiryRecord = {
    id: randomUUID(),
    name: input.name,
    phone: input.phone,
    company: input.company || null,
    service: input.service || null,
    billboardCode: input.billboardCode || null,
    message: input.message || null,
    createdAt: new Date().toISOString(),
  };
  await mutateLocalDb((db) => {
    db.inquiries.unshift(record);
  });
  return { source: "local" };
}

export async function listInquiriesForAdmin(
  mode: DataSourceName,
): Promise<InquiryRecord[]> {
  if (mode === "supabase") {
    const supabase = await getAdminSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("inquiries")
        .select(
          "id, name, phone, company, service, billboard_code, message, created_at",
        )
        .order("created_at", { ascending: false });
      if (!error) {
        return ((data ?? []) as InquiryRow[]).map(rowToInquiry);
      }
      console.error("Failed to list inquiries from Supabase:", error);
    }
  }
  const db = await readLocalDb();
  return [...db.inquiries].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export async function deleteInquiryRecord(
  mode: DataSourceName,
  id: string,
): Promise<void> {
  if (mode === "supabase") {
    const supabase = await getAdminSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from("inquiries").delete().eq("id", id);
      if (!error) return;
    }
  }
  await mutateLocalDb((db) => {
    db.inquiries = db.inquiries.filter((item) => item.id !== id);
  });
}
