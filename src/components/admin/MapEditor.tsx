"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import Link from "next/link";
import { BillboardGalleryArt } from "@/components/art/BillboardGalleryArt";
import {
  ShirazMap,
  type ShirazMapHandle,
} from "@/components/map/ShirazMap";
import {
  KIND_LABEL,
  KIND_ORDER,
  STATUS_LABEL,
  STATUS_ORDER,
  geoToLegacyMap,
  roundGeo,
} from "@/lib/map";
import { toPersianDigits } from "@/lib/fa";
import type {
  Billboard,
  BillboardImageKind,
  BillboardStatus,
} from "@/lib/types";

type Props = {
  initialBillboards: Billboard[];
  backendMode: "supabase" | "local";
  initialSelectedId?: string | null;
};

type FormState = {
  code: string;
  title: string;
  locationName: string;
  address: string;
  lat: string;
  lng: string;
  mapX: string;
  mapY: string;
  status: BillboardStatus;
  widthM: string;
  heightM: string;
  type: string;
  period: string;
  priceLabel: string;
  trafficLabel: string;
  description: string;
  isSample: boolean;
  featured: boolean;
  sortOrder: string;
  artVariant: string;
};

type Toast = {
  type: "success" | "error";
  message: string;
} | null;

function billboardToForm(b: Billboard): FormState {
  return {
    code: b.code,
    title: b.title,
    locationName: b.locationName,
    address: b.address,
    lat: String(b.lat),
    lng: String(b.lng),
    mapX: String(b.mapX),
    mapY: String(b.mapY),
    status: b.status,
    widthM: String(b.widthM),
    heightM: String(b.heightM),
    type: b.type,
    period: b.period,
    priceLabel: b.priceLabel,
    trafficLabel: b.trafficLabel,
    description: b.description,
    isSample: b.isSample,
    featured: b.featured,
    sortOrder: String(b.sortOrder),
    artVariant: String(b.artVariant),
  };
}

function formToPatch(form: FormState) {
  const lat = Number(form.lat);
  const lng = Number(form.lng);
  const { mapX, mapY } = geoToLegacyMap(lat, lng);
  return {
    code: form.code,
    title: form.title,
    locationName: form.locationName,
    address: form.address,
    lat,
    lng,
    mapX,
    mapY,
    status: form.status,
    widthM: Number(form.widthM),
    heightM: Number(form.heightM),
    type: form.type,
    period: form.period,
    priceLabel: form.priceLabel,
    trafficLabel: form.trafficLabel,
    description: form.description,
    isSample: form.isSample,
    featured: form.featured,
    sortOrder: Number(form.sortOrder),
    artVariant: Number(form.artVariant),
  };
}

function formsEqual(a: FormState, b: FormState): boolean {
  return (Object.keys(a) as Array<keyof FormState>).every(
    (key) => a[key] === b[key],
  );
}

async function apiJson<T>(
  url: string,
  init?: RequestInit,
): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
  const response = await fetch(url, init);
  if (response.status === 401 && typeof window !== "undefined") {
    window.location.replace("/admin/login");
  }
  let data: T & { error?: string };
  try {
    data = (await response.json()) as T & { error?: string };
  } catch {
    data = { error: "پاسخ نامعتبر از سرور." } as T & { error?: string };
  }
  return { ok: response.ok, status: response.status, data };
}

export function MapEditor({
  initialBillboards,
  backendMode,
  initialSelectedId,
}: Props) {
  const [items, setItems] = useState<Billboard[]>(initialBillboards);
  const sorted = useMemo(
    () =>
      [...items].sort((a, b) =>
        a.sortOrder !== b.sortOrder
          ? a.sortOrder - b.sortOrder
          : a.code.localeCompare(b.code),
      ),
    [items],
  );

  const initialSelected =
    items.find((item) => item.id === initialSelectedId) ?? sorted[0] ?? null;

  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelected?.id ?? null,
  );
  const [tab, setTab] = useState<"info" | "images">("info");
  const [form, setForm] = useState<FormState | null>(() =>
    initialSelected ? billboardToForm(initialSelected) : null,
  );
  const [toast, setToast] = useState<Toast>(null);
  const [saving, setSaving] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [busyKind, setBusyKind] = useState<BillboardImageKind | null>(null);
  const [altDrafts, setAltDrafts] = useState<Record<string, string>>({});
  const [urlDrafts, setUrlDrafts] = useState<Record<string, string>>({});
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const mapRef = useRef<ShirazMapHandle>(null);

  const selected = useMemo(
    () => items.find((item) => item.id === selectedId) ?? null,
    [items, selectedId],
  );

  const baselineForm = useMemo(
    () => (selected ? billboardToForm(selected) : null),
    [selected],
  );
  const dirty = Boolean(
    form && baselineForm && !formsEqual(form, baselineForm),
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const draftKey = (kind: BillboardImageKind) =>
    `${selected?.id ?? ""}:${kind}`;

  const getAltValue = (kind: BillboardImageKind) => {
    const image = selected?.images.find((img) => img.kind === kind);
    return altDrafts[draftKey(kind)] ?? image?.alt ?? "";
  };

  const getUrlValue = (kind: BillboardImageKind) =>
    urlDrafts[draftKey(kind)] ?? "";

  const setUrlDraft = (kind: BillboardImageKind, value: string) =>
    setUrlDrafts((current) => ({ ...current, [draftKey(kind)]: value }));

  const setAltDraft = (kind: BillboardImageKind, value: string) =>
    setAltDrafts((current) => ({ ...current, [draftKey(kind)]: value }));

  const showToast = useCallback((type: "success" | "error", message: string) => {
    setToast({ type, message });
  }, []);

  const selectBillboard = useCallback(
    (id: string, focus = true) => {
      const target = items.find((item) => item.id === id);
      if (!target) return;
      setSelectedId(id);
      setForm(billboardToForm(target));
      setTab("info");
      if (focus) {
        mapRef.current?.focusOn(target.lat, target.lng, 13.2);
      }
    },
    [items],
  );

  const updateItem = useCallback((billboard: Billboard) => {
    setItems((current) =>
      current.map((item) => (item.id === billboard.id ? billboard : item)),
    );
  }, []);

  /* ------------------------------ Camera ------------------------------- */

  const zoomBy = useCallback((direction: "in" | "out") => {
    if (direction === "in") mapRef.current?.zoomIn();
    else mapRef.current?.zoomOut();
  }, []);

  const resetCamera = useCallback(() => {
    mapRef.current?.resetView();
  }, []);

  /* -------------------------- Marker dragging -------------------------- */

  const persistPosition = useCallback(
    async (id: string, lat: number, lng: number) => {
      const geo = roundGeo(lat, lng);
      const { mapX, mapY } = geoToLegacyMap(geo.lat, geo.lng);
      const { ok, data } = await apiJson<{ ok?: boolean; billboard?: Billboard }>(
        `/api/admin/billboards/${id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lat: geo.lat,
            lng: geo.lng,
            mapX,
            mapY,
          }),
        },
      );
      if (!ok || !data.billboard) {
        showToast("error", data.error || "ذخیره موقعیت انجام نشد.");
        return;
      }
      updateItem(data.billboard);
      setForm((current) =>
        current
          ? {
              ...current,
              lat: String(data.billboard!.lat),
              lng: String(data.billboard!.lng),
              mapX: String(data.billboard!.mapX),
              mapY: String(data.billboard!.mapY),
            }
          : current,
      );
      showToast(
        "success",
        `موقعیت ${data.billboard.code} ذخیره شد (${toPersianDigits(
          data.billboard.lat.toFixed(5),
        )}، ${toPersianDigits(data.billboard.lng.toFixed(5))}).`,
      );
    },
    [showToast, updateItem],
  );

  const handleMarkerDragStart = useCallback(
    (id: string) => {
      setDraggingId(id);
      if (selectedId === id) return;
      const target = items.find((item) => item.id === id);
      if (!target) return;
      setSelectedId(id);
      setForm(billboardToForm(target));
      setTab("info");
    },
    [items, selectedId],
  );

  const handleMarkerDrag = useCallback(
    (id: string, lat: number, lng: number) => {
      const geo = roundGeo(lat, lng);
      const { mapX, mapY } = geoToLegacyMap(geo.lat, geo.lng);
      setItems((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, lat: geo.lat, lng: geo.lng, mapX, mapY }
            : item,
        ),
      );
      setForm((current) =>
        current && selectedId === id
          ? {
              ...current,
              lat: String(geo.lat),
              lng: String(geo.lng),
              mapX: String(mapX),
              mapY: String(mapY),
            }
          : current,
      );
    },
    [selectedId],
  );

  const handleMarkerDragEnd = useCallback(
    (id: string, lat: number, lng: number) => {
      setDraggingId(null);
      const geo = roundGeo(lat, lng);
      const { mapX, mapY } = geoToLegacyMap(geo.lat, geo.lng);
      setItems((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, lat: geo.lat, lng: geo.lng, mapX, mapY }
            : item,
        ),
      );
      setForm((current) =>
        current && selectedId === id
          ? {
              ...current,
              lat: String(geo.lat),
              lng: String(geo.lng),
              mapX: String(mapX),
              mapY: String(mapY),
            }
          : current,
      );
      void persistPosition(id, geo.lat, geo.lng);
    },
    [persistPosition, selectedId],
  );

  /* ------------------------------ Fields ------------------------------- */

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  };

  const setGeoField = (key: "lat" | "lng", value: string) => {
    setForm((current) => {
      if (!current) return current;
      const next = { ...current, [key]: value };
      const lat = Number(next.lat);
      const lng = Number(next.lng);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        const { mapX, mapY } = geoToLegacyMap(lat, lng);
        next.mapX = String(mapX);
        next.mapY = String(mapY);
      }
      return next;
    });
  };

  const handleSave = async () => {
    if (!selected || !form) return;
    setSaving(true);
    try {
      const { ok, data } = await apiJson<{ ok?: boolean; billboard?: Billboard }>(
        `/api/admin/billboards/${selected.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formToPatch(form)),
        },
      );
      if (!ok || !data.billboard) {
        showToast("error", data.error || "ذخیره تغییرات انجام نشد.");
        return;
      }
      updateItem(data.billboard);
      setForm(billboardToForm(data.billboard));
      showToast("success", `تغییرات تابلو ${data.billboard.code} ذخیره شد.`);
    } catch {
      showToast("error", "خطا در ارتباط با سرور.");
    } finally {
      setSaving(false);
    }
  };

  const handleResetForm = () => {
    if (!selected) return;
    setForm(billboardToForm(selected));
    showToast("success", "فرم به مقادیر ذخیره‌شده بازگردانده شد.");
  };

  const handleCreate = async () => {
    if (creating) return;
    setCreating(true);
    try {
      const usedCodes = new Set(items.map((item) => item.code.toUpperCase()));
      let nextNumber = 1;
      for (const item of items) {
        const match = /^KP-(\d+)$/i.exec(item.code);
        if (match) nextNumber = Math.max(nextNumber, Number(match[1]) + 1);
      }
      let code = `KP-${String(nextNumber).padStart(2, "0")}`;
      while (usedCodes.has(code.toUpperCase())) {
        nextNumber += 1;
        code = `KP-${String(nextNumber).padStart(2, "0")}`;
      }
      const maxSort = items.reduce((max, item) => Math.max(max, item.sortOrder), 0);
      const newLat = 29.628;
      const newLng = 52.545;
      const newLegacy = geoToLegacyMap(newLat, newLng);
      const { ok, data } = await apiJson<{ ok?: boolean; billboard?: Billboard }>(
        "/api/admin/billboards",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code,
            title: "تابلوی جدید",
            locationName: "موقعیت جدید روی نقشه",
            address: "شیراز",
            lat: newLat,
            lng: newLng,
            mapX: newLegacy.mapX,
            mapY: newLegacy.mapY,
            status: "available",
            widthM: 8,
            heightM: 3,
            type: "بیلبورد شهری",
            period: "۳۰ روز",
            priceLabel: "استعلام قیمت",
            trafficLabel: "",
            description: "",
            isSample: false,
            featured: false,
            sortOrder: maxSort + 1,
            artVariant: 0,
          }),
        },
      );
      if (!ok || !data.billboard) {
        showToast("error", data.error || "افزودن تابلو انجام نشد.");
        return;
      }
      const created = data.billboard;
      setItems((current) => [...current, created]);
      setSelectedId(created.id);
      setForm(billboardToForm(created));
      setTab("info");
      mapRef.current?.focusOn(created.lat, created.lng, 13.2);
      showToast(
        "success",
        `تابلو جدید با کد ${created.code} ساخته شد. مشخصات را ویرایش و ذخیره کنید.`,
      );
    } catch {
      showToast("error", "خطا در ارتباط با سرور.");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!selected || deleting) return;
    const confirmed = window.confirm(
      `تابلوی ${selected.code} — ${selected.title} حذف شود؟ این عملیات قابل بازگشت نیست و تصاویر آپلودی آن نیز حذف می‌شوند.`,
    );
    if (!confirmed) return;
    setDeleting(true);
    try {
      const { ok, data } = await apiJson<{ ok?: boolean }>(
        `/api/admin/billboards/${selected.id}`,
        { method: "DELETE" },
      );
      if (!ok) {
        showToast("error", data.error || "حذف تابلو انجام نشد.");
        return;
      }
      const remaining = items.filter((item) => item.id !== selected.id);
      setItems(remaining);
      const next = remaining[0] ?? null;
      setSelectedId(next?.id ?? null);
      setForm(next ? billboardToForm(next) : null);
      setTab("info");
      showToast("success", `تابلو ${selected.code} حذف شد.`);
    } catch {
      showToast("error", "خطا در ارتباط با سرور.");
    } finally {
      setDeleting(false);
    }
  };

  /* ------------------------------ Images ------------------------------- */

  const handleImageUpload = async (
    kind: BillboardImageKind,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !selected) return;
    setBusyKind(kind);
    try {
      const body = new FormData();
      body.append("kind", kind);
      body.append("file", file);
      const altValue = getAltValue(kind).trim();
      if (altValue) body.append("alt", altValue);
      const response = await fetch(
        `/api/admin/billboards/${selected.id}/images`,
        { method: "POST", body },
      );
      if (response.status === 401) {
        window.location.replace("/admin/login");
        return;
      }
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        billboard?: Billboard;
      };
      if (!response.ok || !data.billboard) {
        showToast("error", data.error || "آپلود تصویر انجام نشد.");
        return;
      }
      updateItem(data.billboard);
      showToast("success", `تصویر «${KIND_LABEL[kind]}» به‌روزرسانی شد.`);
    } catch {
      showToast("error", "خطا در آپلود تصویر.");
    } finally {
      setBusyKind(null);
    }
  };

  const handleImageJson = async (
    kind: BillboardImageKind,
    payload: { url?: string; alt?: string },
    successMessage: string,
  ) => {
    if (!selected) return;
    setBusyKind(kind);
    try {
      const { ok, data } = await apiJson<{ ok?: boolean; billboard?: Billboard }>(
        `/api/admin/billboards/${selected.id}/images`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind, ...payload }),
        },
      );
      if (!ok || !data.billboard) {
        showToast("error", data.error || "ذخیره تصویر انجام نشد.");
        return;
      }
      updateItem(data.billboard);
      showToast("success", successMessage);
    } catch {
      showToast("error", "خطا در ارتباط با سرور.");
    } finally {
      setBusyKind(null);
    }
  };

  const handleImageUrlSubmit = async (kind: BillboardImageKind) => {
    const url = getUrlValue(kind).trim();
    if (!url) {
      showToast("error", "نشانی تصویر را وارد کنید.");
      return;
    }
    const altValue = getAltValue(kind).trim();
    await handleImageJson(
      kind,
      { url, alt: altValue || undefined },
      `نشانی تصویر «${KIND_LABEL[kind]}» ذخیره شد.`,
    );
    setUrlDraft(kind, "");
  };

  const handleImageDelete = async (
    kind: BillboardImageKind,
    imageId: string,
  ) => {
    if (!selected) return;
    if (!window.confirm(`تصویر «${KIND_LABEL[kind]}» حذف شود؟`)) return;
    setBusyKind(kind);
    try {
      const { ok, data } = await apiJson<{ ok?: boolean; billboard?: Billboard }>(
        `/api/admin/billboards/${selected.id}/images/${imageId}`,
        { method: "DELETE" },
      );
      if (!ok || !data.billboard) {
        showToast("error", data.error || "حذف تصویر انجام نشد.");
        return;
      }
      updateItem(data.billboard);
      showToast("success", `تصویر «${KIND_LABEL[kind]}» حذف شد.`);
    } catch {
      showToast("error", "خطا در ارتباط با سرور.");
    } finally {
      setBusyKind(null);
    }
  };

  const statusCounts = useMemo(() => {
    const counts: Record<BillboardStatus, number> = {
      available: 0,
      reserved: 0,
      soon: 0,
    };
    for (const item of items) counts[item.status] += 1;
    return counts;
  }, [items]);

  return (
    <div className="admin-editor">
      <div className="admin-toolbar">
        <div className="admin-toolbar__info">
          <span className="admin-badge admin-badge--ok">
            {backendMode === "supabase" ? "Supabase" : "حافظه محلی"}
          </span>
          <span>
            {toPersianDigits(items.length)} تابلو
            {" · "}
            آماده اجاره: {toPersianDigits(statusCounts.available)}
            {" · "}
            رزرو: {toPersianDigits(statusCounts.reserved)}
            {" · "}
            به‌زودی: {toPersianDigits(statusCounts.soon)}
          </span>
        </div>
        <div className="admin-toolbar__actions">
          <button
            type="button"
            className="admin-btn admin-btn--gold"
            onClick={handleCreate}
            disabled={creating}
          >
            {creating ? "در حال افزودن…" : "افزودن تابلو جدید"}
          </button>
          <Link href="/#map" className="admin-btn admin-btn--ghost">
            مشاهده نقشه در سایت
          </Link>
        </div>
      </div>

      <div className="admin-editor__grid">
        <div className="map-shell admin-editor__map">
          <div className="map-shell__bar">
            <div className="map-shell__title">
              <span>
                <strong>نقشه تعاملی</strong> — برای انتخاب روی نشانگر کلیک کنید و
                برای جابه‌جایی بکشید
              </span>
            </div>
            <div className="map-shell__status">
              <span>
                {selected
                  ? `${selected.code} انتخاب شده`
                  : "تابلویی انتخاب نشده"}
              </span>
            </div>
          </div>

          <div
            className={`map-shell__viewport map-shell__viewport--admin is-editing ${
              draggingId ? "is-dragging-marker" : ""
            }`}
          >
            <ShirazMap
              ref={mapRef}
              billboards={sorted}
              selectedId={selectedId}
              editable
              initialFocus={
                initialSelected
                  ? {
                      lat: initialSelected.lat,
                      lng: initialSelected.lng,
                      zoom: 13.2,
                    }
                  : null
              }
              ariaLabel="نقشه تعاملی مدیریت تابلوهای شیراز"
              onSelect={(id) => selectBillboard(id, false)}
              onMarkerDragStart={handleMarkerDragStart}
              onMarkerDrag={handleMarkerDrag}
              onMarkerDragEnd={handleMarkerDragEnd}
            />

            <div
              className="map-controls"
              onPointerDown={(event) => event.stopPropagation()}
              onDoubleClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="map-control-btn"
                onClick={() => zoomBy("in")}
                aria-label="بزرگ‌نمایی نقشه"
              >
                +
              </button>
              <button
                type="button"
                className="map-control-btn"
                onClick={() => zoomBy("out")}
                aria-label="کوچک‌نمایی نقشه"
              >
                −
              </button>
              <button
                type="button"
                className="map-control-btn"
                onClick={resetCamera}
                aria-label="بازنشانی نما"
                style={{ fontSize: "0.85rem" }}
              >
                ↺
              </button>
            </div>

            <div className="map-legend" aria-label="راهنمای وضعیت تابلوها">
              <span className="map-legend__item">
                <span className="map-legend__dot" /> آماده اجاره
              </span>
              <span className="map-legend__item">
                <span className="map-legend__dot map-legend__dot--reserved" />{" "}
                رزرو شده
              </span>
              <span className="map-legend__item">
                <span className="map-legend__dot map-legend__dot--soon" />{" "}
                به‌زودی
              </span>
            </div>
          </div>

          <div className="map-shell__foot">
            <span>
              کشیدن نشانگر = جابه‌جایی و ذخیره خودکار موقعیت · کشیدن پس‌زمینه =
              جابه‌جایی نقشه
            </span>
            <span>
              {selected ? (
                <>
                  موقعیت: <strong dir="ltr">{selected.lat.toFixed(5)}</strong> ،{" "}
                  <strong dir="ltr">{selected.lng.toFixed(5)}</strong>
                </>
              ) : (
                "—"
              )}
            </span>
          </div>
        </div>

        <aside className="admin-panel" aria-label="ویرایش تابلو">
          {selected && form ? (
            <>
              <div className="admin-panel__head">
                <div>
                  <div className="admin-panel__id-row">
                    <span className="billboard-panel__code">
                      {selected.code}
                    </span>
                    <span
                      className={`status-pill status-pill--${selected.status}`}
                    >
                      {STATUS_LABEL[selected.status]}
                    </span>
                  </div>
                  <h2 className="admin-panel__title">{selected.title}</h2>
                </div>
                <button
                  type="button"
                  className="admin-btn admin-btn--danger admin-btn--sm"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  {deleting ? "در حال حذف…" : "حذف تابلو"}
                </button>
              </div>

              <div className="admin-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "info"}
                  className={`admin-tab ${tab === "info" ? "is-active" : ""}`}
                  onClick={() => setTab("info")}
                >
                  اطلاعات تابلو
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "images"}
                  className={`admin-tab ${tab === "images" ? "is-active" : ""}`}
                  onClick={() => setTab("images")}
                >
                  تصاویر ({toPersianDigits(
                    selected.images.filter((img) => Boolean(img.url)).length,
                  )}
                  /۴)
                </button>
              </div>

              {tab === "info" && (
                <div className="admin-panel__body">
                  <div className="admin-form-grid">
                    <div className="form-field">
                      <label htmlFor="f-code">کد تابلو</label>
                      <input
                        id="f-code"
                        value={form.code}
                        dir="ltr"
                        onChange={(e) => setField("code", e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="f-status">وضعیت</label>
                      <select
                        id="f-status"
                        value={form.status}
                        onChange={(e) =>
                          setField("status", e.target.value as BillboardStatus)
                        }
                      >
                        {STATUS_ORDER.map((status) => (
                          <option key={status} value={status}>
                            {STATUS_LABEL[status]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field admin-form-grid__full">
                      <label htmlFor="f-title">عنوان تابلو</label>
                      <input
                        id="f-title"
                        value={form.title}
                        onChange={(e) => setField("title", e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="f-location">نام موقعیت</label>
                      <input
                        id="f-location"
                        value={form.locationName}
                        onChange={(e) =>
                          setField("locationName", e.target.value)
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="f-type">نوع تابلو</label>
                      <input
                        id="f-type"
                        value={form.type}
                        onChange={(e) => setField("type", e.target.value)}
                      />
                    </div>
                    <div className="form-field admin-form-grid__full">
                      <label htmlFor="f-address">نشانی</label>
                      <input
                        id="f-address"
                        value={form.address}
                        onChange={(e) => setField("address", e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="f-lat">عرض جغرافیایی (Latitude)</label>
                      <input
                        id="f-lat"
                        type="number"
                        step="any"
                        dir="ltr"
                        value={form.lat}
                        onChange={(e) => setGeoField("lat", e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="f-lng">طول جغرافیایی (Longitude)</label>
                      <input
                        id="f-lng"
                        type="number"
                        step="any"
                        dir="ltr"
                        value={form.lng}
                        onChange={(e) => setGeoField("lng", e.target.value)}
                      />
                    </div>
                    <div className="form-field admin-form-grid__full">
                      <span className="form-field__hint">
                        موقعیت روی نقشه را می‌توانید مستقیم روی نقشه بکشید یا
                        مختصات جغرافیایی را وارد کنید. موقعیت قدیمی نقشه
                        (محاسبه‌شده): X {toPersianDigits(form.mapX)} · Y{" "}
                        {toPersianDigits(form.mapY)}
                      </span>
                    </div>
                    <div className="form-field">
                      <label htmlFor="f-width">عرض (متر)</label>
                      <input
                        id="f-width"
                        type="number"
                        step="0.1"
                        min="0.1"
                        dir="ltr"
                        value={form.widthM}
                        onChange={(e) => setField("widthM", e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="f-height">ارتفاع (متر)</label>
                      <input
                        id="f-height"
                        type="number"
                        step="0.1"
                        min="0.1"
                        dir="ltr"
                        value={form.heightM}
                        onChange={(e) => setField("heightM", e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="f-period">دوره نمایش</label>
                      <input
                        id="f-period"
                        value={form.period}
                        onChange={(e) => setField("period", e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="f-price">هزینه</label>
                      <input
                        id="f-price"
                        value={form.priceLabel}
                        onChange={(e) =>
                          setField("priceLabel", e.target.value)
                        }
                      />
                    </div>
                    <div className="form-field admin-form-grid__full">
                      <label htmlFor="f-traffic">مخاطب و ترافیک</label>
                      <input
                        id="f-traffic"
                        value={form.trafficLabel}
                        onChange={(e) =>
                          setField("trafficLabel", e.target.value)
                        }
                      />
                    </div>
                    <div className="form-field admin-form-grid__full">
                      <label htmlFor="f-desc">توضیحات</label>
                      <textarea
                        id="f-desc"
                        rows={4}
                        value={form.description}
                        onChange={(e) =>
                          setField("description", e.target.value)
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="f-sort">ترتیب نمایش</label>
                      <input
                        id="f-sort"
                        type="number"
                        min={0}
                        dir="ltr"
                        value={form.sortOrder}
                        onChange={(e) => setField("sortOrder", e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="f-art">سبک تصویر جایگزین</label>
                      <input
                        id="f-art"
                        type="number"
                        min={0}
                        max={99}
                        dir="ltr"
                        value={form.artVariant}
                        onChange={(e) => setField("artVariant", e.target.value)}
                      />
                    </div>
                    <label className="admin-check">
                      <input
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) =>
                          setField("featured", e.target.checked)
                        }
                      />
                      <span>تابلوی ویژه (نمایش پیش‌فرض در نقشه و هدر)</span>
                    </label>
                    <label className="admin-check">
                      <input
                        type="checkbox"
                        checked={form.isSample}
                        onChange={(e) => setField("isSample", e.target.checked)}
                      />
                      <span>نمایش برچسب «داده نمونه» به بازدیدکننده</span>
                    </label>
                  </div>

                  <div className="admin-panel__footer">
                    <button
                      type="button"
                      className="admin-btn admin-btn--gold"
                      onClick={handleSave}
                      disabled={saving || !dirty}
                    >
                      {saving ? "در حال ذخیره…" : "ذخیره تغییرات"}
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--ghost"
                      onClick={handleResetForm}
                      disabled={saving || !dirty}
                    >
                      بازنشانی فرم
                    </button>
                    {dirty && (
                      <span className="admin-dirty">تغییرات ذخیره‌نشده دارید</span>
                    )}
                  </div>
                </div>
              )}

              {tab === "images" && (
                <div className="admin-panel__body">
                  <p className="admin-panel__note">
                    برای هر نما یک عکس واقعی آپلود کنید (حداکثر ۸ مگابایت،
                    JPG/PNG/WebP/AVIF/GIF). می‌توانید به‌جای آپلود، نشانی
                    اینترنتی تصویر را وارد کنید. اگر تصویری ثبت نشود، طرح
                    جایگزین نمایش داده می‌شود.
                  </p>
                  <div className="admin-images">
                    {KIND_ORDER.map((kind) => {
                      const image = selected.images.find(
                        (img) => img.kind === kind,
                      );
                      const busy = busyKind === kind;
                      const inputId = `upload-${selected.id}-${kind}`;
                      return (
                        <div key={kind} className="admin-image-card">
                          <div className="admin-image-card__preview">
                            {image?.url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={image.url} alt={image.alt} />
                            ) : (
                              <BillboardGalleryArt
                                uid={`admin-${selected.id}-${kind}`}
                                code={selected.code}
                                title={selected.title}
                                variant={selected.artVariant}
                                kind={kind}
                              />
                            )}
                            {busy && (
                              <span className="admin-image-card__busy">
                                در حال ذخیره…
                              </span>
                            )}
                          </div>
                          <div className="admin-image-card__body">
                            <strong>{KIND_LABEL[kind]}</strong>
                            <label
                              htmlFor={inputId}
                              className="admin-btn admin-btn--ghost admin-btn--sm admin-btn--block"
                            >
                              {image?.url ? "جایگزینی عکس" : "آپلود عکس"}
                            </label>
                            <input
                              id={inputId}
                              type="file"
                              className="admin-file-input"
                              accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                              onChange={(e) => handleImageUpload(kind, e)}
                              disabled={busy}
                            />
                            <input
                              className="admin-image-card__alt"
                              aria-label={`توضیح تصویر ${KIND_LABEL[kind]}`}
                              placeholder="توضیح تصویر (alt)"
                              value={getAltValue(kind)}
                              onChange={(e) => setAltDraft(kind, e.target.value)}
                              onBlur={() => {
                                const nextAlt = getAltValue(kind).trim();
                                if (image && nextAlt && nextAlt !== image.alt) {
                                  void handleImageJson(
                                    kind,
                                    { alt: nextAlt },
                                    `توضیح تصویر «${KIND_LABEL[kind]}» ذخیره شد.`,
                                  );
                                }
                                setAltDrafts((current) => {
                                  const copy = { ...current };
                                  delete copy[draftKey(kind)];
                                  return copy;
                                });
                              }}
                            />
                            <div className="admin-image-card__url">
                              <input
                                aria-label={`نشانی تصویر ${KIND_LABEL[kind]}`}
                                placeholder="یا نشانی تصویر: https://…"
                                dir="ltr"
                                value={getUrlValue(kind)}
                                onChange={(e) =>
                                  setUrlDraft(kind, e.target.value)
                                }
                              />
                              <button
                                type="button"
                                className="admin-btn admin-btn--ghost admin-btn--sm"
                                onClick={() => handleImageUrlSubmit(kind)}
                                disabled={busy}
                              >
                                ثبت
                              </button>
                            </div>
                            {image && (
                              <button
                                type="button"
                                className="admin-btn admin-btn--danger admin-btn--sm admin-btn--block"
                                onClick={() =>
                                  handleImageDelete(kind, image.id)
                                }
                                disabled={busy}
                              >
                                حذف تصویر
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="admin-panel__empty">
              <strong>تابلویی انتخاب نشده است</strong>
              <p>
                روی یک نشانگر روی نقشه کلیک کنید تا مشخصات آن را ویرایش کنید یا
                با دکمه «افزودن تابلو جدید» یک موقعیت تازه بسازید.
              </p>
              <button
                type="button"
                className="admin-btn admin-btn--gold"
                onClick={handleCreate}
                disabled={creating}
              >
                {creating ? "در حال افزودن…" : "افزودن تابلو جدید"}
              </button>
            </div>
          )}
        </aside>
      </div>

      {toast && (
        <div
          className={`admin-toast admin-toast--${toast.type}`}
          role="status"
          aria-live="polite"
        >
          <span>{toast.message}</span>
          <button
            type="button"
            aria-label="بستن پیام"
            onClick={() => setToast(null)}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
