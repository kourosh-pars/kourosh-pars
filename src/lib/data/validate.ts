import type {
  BillboardFields,
  BillboardStatus,
  BillboardImageKind,
} from "@/lib/types";

export type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

const STATUSES: BillboardStatus[] = ["available", "reserved", "soon"];
const KINDS: BillboardImageKind[] = ["main", "front", "side", "context"];

function asString(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  return value.trim().slice(0, max);
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const normalized = value
      .trim()
      .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function asBoolean(value: unknown): boolean | null {
  if (typeof value === "boolean") return value;
  if (value === "true" || value === "on" || value === 1) return true;
  if (value === "false" || value === "off" || value === 0) return false;
  return null;
}

/**
 * Validates a partial billboard update coming from the admin API.
 * Only keys present on the input are returned; unknown keys are ignored.
 */
export function parseBillboardPatch(
  input: unknown,
): ParseResult<Partial<BillboardFields>> {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, error: "داده‌های ارسالی نامعتبر است." };
  }
  const raw = input as Record<string, unknown>;
  const patch: Partial<BillboardFields> = {};

  if ("code" in raw) {
    const code = asString(raw.code, 32);
    if (!code) return { ok: false, error: "کد تابلو الزامی است." };
    patch.code = code;
  }
  if ("title" in raw) {
    const title = asString(raw.title, 160);
    if (!title) return { ok: false, error: "عنوان تابلو الزامی است." };
    patch.title = title;
  }
  if ("locationName" in raw) {
    const value = asString(raw.locationName, 180);
    if (!value) return { ok: false, error: "نام موقعیت الزامی است." };
    patch.locationName = value;
  }
  if ("address" in raw) {
    const value = asString(raw.address, 260);
    if (!value) return { ok: false, error: "نشانی تابلو الزامی است." };
    patch.address = value;
  }

  if ("lat" in raw) {
    const n = asNumber(raw.lat);
    if (n === null || n < -90 || n > 90)
      return { ok: false, error: "عرض جغرافیایی معتبر نیست." };
    patch.lat = Number(n.toFixed(6));
  }
  if ("lng" in raw) {
    const n = asNumber(raw.lng);
    if (n === null || n < -180 || n > 180)
      return { ok: false, error: "طول جغرافیایی معتبر نیست." };
    patch.lng = Number(n.toFixed(6));
  }
  if ("mapX" in raw) {
    const n = asNumber(raw.mapX);
    if (n === null || n < 0 || n > 1000)
      return { ok: false, error: "موقعیت افقی نقشه باید بین ۰ تا ۱۰۰۰ باشد." };
    patch.mapX = Math.round(n);
  }
  if ("mapY" in raw) {
    const n = asNumber(raw.mapY);
    if (n === null || n < 0 || n > 700)
      return { ok: false, error: "موقعیت عمودی نقشه باید بین ۰ تا ۷۰۰ باشد." };
    patch.mapY = Math.round(n);
  }
  if ("status" in raw) {
    if (!STATUSES.includes(raw.status as BillboardStatus))
      return { ok: false, error: "وضعیت تابلو نامعتبر است." };
    patch.status = raw.status as BillboardStatus;
  }
  if ("widthM" in raw) {
    const n = asNumber(raw.widthM);
    if (n === null || n <= 0 || n > 500)
      return { ok: false, error: "عرض تابلو باید بزرگ‌تر از صفر باشد." };
    patch.widthM = Number(n.toFixed(1));
  }
  if ("heightM" in raw) {
    const n = asNumber(raw.heightM);
    if (n === null || n <= 0 || n > 500)
      return { ok: false, error: "ارتفاع تابلو باید بزرگ‌تر از صفر باشد." };
    patch.heightM = Number(n.toFixed(1));
  }
  if ("type" in raw) {
    const value = asString(raw.type, 140);
    if (!value) return { ok: false, error: "نوع تابلو الزامی است." };
    patch.type = value;
  }
  if ("period" in raw) {
    const value = asString(raw.period, 140);
    patch.period = value ?? "";
  }
  if ("priceLabel" in raw) {
    const value = asString(raw.priceLabel, 140);
    patch.priceLabel = value || "استعلام قیمت";
  }
  if ("trafficLabel" in raw) {
    const value = asString(raw.trafficLabel, 220);
    patch.trafficLabel = value ?? "";
  }
  if ("description" in raw) {
    const value = asString(raw.description, 3000);
    patch.description = value ?? "";
  }
  if ("isSample" in raw) {
    const b = asBoolean(raw.isSample);
    if (b === null) return { ok: false, error: "مقدار داده نمونه نامعتبر است." };
    patch.isSample = b;
  }
  if ("featured" in raw) {
    const b = asBoolean(raw.featured);
    if (b === null) return { ok: false, error: "مقدار ویژه بودن نامعتبر است." };
    patch.featured = b;
  }
  if ("sortOrder" in raw) {
    const n = asNumber(raw.sortOrder);
    if (n === null || n < 0 || n > 100000 || !Number.isInteger(n))
      return { ok: false, error: "ترتیب نمایش نامعتبر است." };
    patch.sortOrder = n;
  }
  if ("artVariant" in raw) {
    const n = asNumber(raw.artVariant);
    if (n === null || n < 0 || n > 99 || !Number.isInteger(n))
      return { ok: false, error: "شماره سبک تصویر نامعتبر است." };
    patch.artVariant = n;
  }

  if (Object.keys(patch).length === 0) {
    return { ok: false, error: "هیچ فیلد قابل ویرایشی ارسال نشده است." };
  }
  return { ok: true, value: patch };
}

export function parseImageKind(value: unknown): BillboardImageKind | null {
  return KINDS.includes(value as BillboardImageKind)
    ? (value as BillboardImageKind)
    : null;
}

export function sanitizeImageUrl(value: unknown): string | null | { error: string } {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return { error: "نشانی تصویر نامعتبر است." };
  const url = value.trim();
  if (!url) return null;
  if (url.length > 2000) return { error: "نشانی تصویر بیش از حد طولانی است." };
  if (
    !url.startsWith("/") &&
    !/^https?:\/\//i.test(url)
  ) {
    return { error: "نشانی تصویر باید با https:// یا / شروع شود." };
  }
  if (url.startsWith("//")) return { error: "نشانی تصویر نامعتبر است." };
  return url;
}

export function sanitizeAlt(value: unknown, fallback: string): string {
  const alt = asString(value, 300);
  return alt || fallback;
}
