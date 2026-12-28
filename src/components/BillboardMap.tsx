"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandPattern } from "@/components/BrandPattern";
import { BillboardGalleryArt } from "@/components/art/BillboardGalleryArt";
import { IconCompass, IconPin } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import {
  ShirazMap,
  type ShirazMapHandle,
} from "@/components/map/ShirazMap";
import {
  KIND_LABEL,
  KIND_ORDER,
  geoToLegacyMap,
  roundGeo,
} from "@/lib/map";
import { toPersianDigits } from "@/lib/fa";
import type { Billboard, BillboardImageKind } from "@/lib/types";

type Props = {
  billboards: Billboard[];
  source: "supabase" | "local" | "sample";
  isAdmin?: boolean;
};

type SaveState =
  | { type: "idle" }
  | { type: "saving"; id: string }
  | { type: "saved"; message: string }
  | { type: "error"; message: string };

const SOURCE_LABEL: Record<Props["source"], string> = {
  supabase: "داده زنده",
  local: "داده محلی",
  sample: "داده نمونه",
};

export function BillboardMap({ billboards, source, isAdmin = false }: Props) {
  const router = useRouter();
  const [items, setItems] = useState<Billboard[]>(billboards);
  const [lastBillboardsProp, setLastBillboardsProp] = useState(billboards);
  if (lastBillboardsProp !== billboards) {
    // Re-sync with fresh server data (e.g. after router.refresh()).
    setLastBillboardsProp(billboards);
    setItems(billboards);
  }

  const initial = useMemo(
    () => items.find((item) => item.featured) ?? items[0],
    [items],
  );

  const [selectedId, setSelectedId] = useState(initial?.id ?? "");
  const [activeKind, setActiveKind] = useState<BillboardImageKind>("main");
  const [editMode, setEditMode] = useState(false);
  const [draggingMarkerId, setDraggingMarkerId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>({ type: "idle" });

  const mapRef = useRef<ShirazMapHandle>(null);

  const selected = useMemo(
    () => items.find((item) => item.id === selectedId) ?? items[0],
    [items, selectedId],
  );

  const activeImage = useMemo(() => {
    const images = selected?.images ?? [];
    return images.find((image) => image.kind === activeKind) ?? images[0];
  }, [selected, activeKind]);

  const selectBillboard = useCallback(
    (billboard: Billboard, focus = true) => {
      setSelectedId(billboard.id);
      setActiveKind("main");
      if (focus) {
        mapRef.current?.focusOn(billboard.lat, billboard.lng, 13.2);
      }
    },
    [],
  );

  const zoomBy = useCallback((direction: "in" | "out") => {
    if (direction === "in") mapRef.current?.zoomIn();
    else mapRef.current?.zoomOut();
  }, []);

  const resetCamera = useCallback(() => {
    mapRef.current?.resetView();
  }, []);

  /* ------------------------- Admin marker dragging ------------------------ */

  const persistPosition = useCallback(
    async (id: string, lat: number, lng: number) => {
      const geo = roundGeo(lat, lng);
      const { mapX, mapY } = geoToLegacyMap(geo.lat, geo.lng);
      setSaveState({ type: "saving", id });
      try {
        const response = await fetch(`/api/admin/billboards/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lat: geo.lat,
            lng: geo.lng,
            mapX,
            mapY,
          }),
        });
        const payload = (await response.json()) as {
          ok?: boolean;
          error?: string;
          billboard?: Billboard;
        };
        if (!response.ok || !payload.ok || !payload.billboard) {
          throw new Error(payload.error || "ذخیره موقعیت انجام نشد.");
        }
        const saved = payload.billboard;
        setItems((current) =>
          current.map((item) => (item.id === id ? saved : item)),
        );
        setSaveState({
          type: "saved",
          message: `موقعیت ${saved.code} ذخیره شد.`,
        });
        router.refresh();
      } catch (error) {
        setSaveState({
          type: "error",
          message:
            error instanceof Error ? error.message : "ذخیره موقعیت انجام نشد.",
        });
      }
    },
    [router],
  );

  const handleSelectMarker = useCallback(
    (id: string) => {
      const billboard = items.find((item) => item.id === id);
      if (!billboard) return;
      selectBillboard(billboard, !editMode);
    },
    [items, editMode, selectBillboard],
  );

  const handleMarkerDragStart = useCallback(
    (id: string) => {
      if (!isAdmin || !editMode) return;
      setDraggingMarkerId(id);
      setSelectedId(id);
      setActiveKind("main");
    },
    [isAdmin, editMode],
  );

  const handleMarkerDrag = useCallback(
    (id: string, lat: number, lng: number) => {
      if (!isAdmin || !editMode) return;
      const geo = roundGeo(lat, lng);
      const { mapX, mapY } = geoToLegacyMap(geo.lat, geo.lng);
      setItems((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, lat: geo.lat, lng: geo.lng, mapX, mapY }
            : item,
        ),
      );
    },
    [isAdmin, editMode],
  );

  const handleMarkerDragEnd = useCallback(
    (id: string, lat: number, lng: number) => {
      setDraggingMarkerId(null);
      if (!isAdmin || !editMode) return;
      const geo = roundGeo(lat, lng);
      const { mapX, mapY } = geoToLegacyMap(geo.lat, geo.lng);
      setItems((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, lat: geo.lat, lng: geo.lng, mapX, mapY }
            : item,
        ),
      );
      void persistPosition(id, geo.lat, geo.lng);
    },
    [isAdmin, editMode, persistPosition],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      mapRef.current?.resetView();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleReserve = () => {
    if (!selected) return;
    window.dispatchEvent(
      new CustomEvent("kp:reserve", {
        detail: { code: selected.code, title: selected.title },
      }),
    );
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  if (!selected) {
    return null;
  }

  return (
    <section
      id="map"
      className="section section--emerald map-section"
      aria-labelledby="map-title"
    >
      <BrandPattern
        className="map-section__pattern"
        uid="map-corner"
        opacity={0.14}
      />
      <div className="container">
        <Reveal className="section-head">
          <div>
            <div className="section-head__meta">
              <span className="section-num">۰۳</span>
              <span className="eyebrow">Shiraz Billboard Atlas</span>
            </div>
            <h2 id="map-title" className="section-title">
              نقشه‌ی زنده‌ی <em>تابلوهای شیراز</em>
            </h2>
          </div>
          <p className="section-lead">
            روی نشانگرها حرکت کنید، شهر را جابه‌جا کنید و هر تابلو را از نزدیک
            ببینید. برای هر موقعیت، نماهای مختلف، ابعاد و شرایط اجاره در دسترس
            است.
          </p>
        </Reveal>

        <Reveal className="map-experience" delay={80}>
          <div className="map-shell">
            <div className="map-shell__bar">
              <div className="map-shell__title">
                <IconCompass size={18} />
                <span>
                  <strong>اطلس تابلوهای شهری</strong> — شیراز
                </span>
              </div>
              <div className="map-shell__status">
                <span>
                  {toPersianDigits(items.length)} موقعیت
                  {editMode
                    ? " · حالت ویرایش"
                    : ` · ${SOURCE_LABEL[source]}`}
                </span>
                {isAdmin && (
                  <button
                    type="button"
                    className={`map-edit-toggle ${editMode ? "is-active" : ""}`}
                    onClick={() => {
                      setEditMode((value) => !value);
                      setSaveState({ type: "idle" });
                      setDraggingMarkerId(null);
                    }}
                  >
                    {editMode ? "پایان ویرایش" : "ویرایش روی نقشه"}
                  </button>
                )}
                {isAdmin && (
                  <Link href="/admin/map" className="map-edit-link">
                    پنل مدیریت
                  </Link>
                )}
              </div>
            </div>

            {editMode && (
              <div className="map-edit-hint" role="status">
                <span>
                  حالت ویرایش فعال است؛ نشانگرها را بکشید تا موقعیت آن‌ها ذخیره
                  شود. برای ویرایش اطلاعات و تصاویر از پنل مدیریت استفاده کنید.
                </span>
                {saveState.type === "saving" && <span>در حال ذخیره…</span>}
                {saveState.type === "saved" && (
                  <span className="map-edit-hint__ok">{saveState.message}</span>
                )}
                {saveState.type === "error" && (
                  <span className="map-edit-hint__err">{saveState.message}</span>
                )}
              </div>
            )}

            <div
              className={`map-shell__viewport ${
                draggingMarkerId ? "is-dragging-marker" : ""
              } ${editMode ? "is-editing" : ""}`}
              aria-label="نقشه تعاملی تابلوهای تبلیغاتی شیراز"
            >
              <ShirazMap
                ref={mapRef}
                billboards={items}
                selectedId={selected.id}
                editable={isAdmin && editMode}
                ariaLabel="نقشه تعاملی تابلوهای تبلیغاتی شیراز"
                onSelect={handleSelectMarker}
                onMarkerDragStart={handleMarkerDragStart}
                onMarkerDrag={handleMarkerDrag}
                onMarkerDragEnd={handleMarkerDragEnd}
              />

              <div
                className="map-controls"
                aria-label="کنترل‌های نقشه"
                onPointerDown={(event) => event.stopPropagation()}
                onDoubleClick={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  className="map-control-btn"
                  onClick={() => zoomBy("in")}
                  aria-label="بزرگ‌نمایی نقشه"
                  title="بزرگ‌نمایی"
                >
                  +
                </button>
                <button
                  type="button"
                  className="map-control-btn"
                  onClick={() => zoomBy("out")}
                  aria-label="کوچک‌نمایی نقشه"
                  title="کوچک‌نمایی"
                >
                  −
                </button>
                <button
                  type="button"
                  className="map-control-btn"
                  onClick={resetCamera}
                  aria-label="بازنشانی نمای نقشه"
                  title="بازنشانی نما"
                  style={{ fontSize: "0.85rem" }}
                >
                  ↺
                </button>
              </div>

              <div className="map-legend" aria-label="راهنمای وضعیت تابلوها">
                <span className="map-legend__item">
                  <span className="map-legend__dot" />
                  آماده اجاره
                </span>
                <span className="map-legend__item">
                  <span className="map-legend__dot map-legend__dot--reserved" />
                  رزرو شده
                </span>
                <span className="map-legend__item">
                  <span className="map-legend__dot map-legend__dot--soon" />
                  به‌زودی
                </span>
              </div>
            </div>

            <div className="map-shell__foot">
              <span>
                {editMode
                  ? "نشانگرها را بکشید تا موقعیت جدید ذخیره شود · برای جابه‌جایی نقشه پس‌زمینه را بکشید"
                  : "برای جابه‌جایی نقشه بکشید · با اسکرول یا دوبار کلیک بزرگ‌نمایی کنید"}
              </span>
              <span>
                <strong>{selected.code}</strong> انتخاب شده است
              </span>
            </div>
          </div>

          {/* Information panel */}
          <aside
            className="billboard-panel"
            aria-live="polite"
            aria-label="اطلاعات تابلو انتخاب‌شده"
          >
            <div className="billboard-panel__head">
              <div className="billboard-panel__id-row">
                <span className="billboard-panel__code">{selected.code}</span>
                <span className={`status-pill status-pill--${selected.status}`}>
                  {selected.status === "available"
                    ? "آماده اجاره"
                    : selected.status === "reserved"
                      ? "رزرو شده"
                      : "به‌زودی"}
                </span>
              </div>
              <h3 className="billboard-panel__title">{selected.title}</h3>
              <p className="billboard-panel__location">
                <IconPin size={15} />
                <span>{selected.locationName}</span>
              </p>
            </div>

            <div className="billboard-gallery">
              <div className="billboard-gallery__main">
                {activeImage?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeImage.url}
                    alt={activeImage.alt || selected.title}
                  />
                ) : (
                  <BillboardGalleryArt
                    uid={`gallery-${selected.id}-${activeKind}`}
                    code={selected.code}
                    title={selected.title}
                    variant={selected.artVariant}
                    kind={activeKind}
                  />
                )}
                <span className="billboard-gallery__caption">
                  {KIND_LABEL[activeKind]}
                  {selected.isSample ? " · تصویر نمونه" : ""}
                </span>
              </div>

              <div
                className="billboard-gallery__thumbs"
                role="tablist"
                aria-label="گالری تصاویر تابلو"
              >
                {KIND_ORDER.map((kind) => {
                  const image = selected.images.find(
                    (item) => item.kind === kind,
                  );
                  return (
                    <button
                      key={kind}
                      type="button"
                      role="tab"
                      aria-selected={activeKind === kind}
                      aria-label={KIND_LABEL[kind]}
                      className={`billboard-gallery__thumb ${
                        activeKind === kind ? "is-active" : ""
                      }`}
                      onClick={() => setActiveKind(kind)}
                    >
                      {image?.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={image.url} alt="" />
                      ) : (
                        <BillboardGalleryArt
                          uid={`thumb-${selected.id}-${kind}`}
                          code={selected.code}
                          title={selected.title}
                          variant={selected.artVariant}
                          kind={kind}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="billboard-panel__body">
              <div className="spec-grid">
                <div className="spec-grid__item">
                  <span className="spec-grid__label">ابعاد نمایش</span>
                  <span className="spec-grid__value">
                    {toPersianDigits(selected.widthM)} ×{" "}
                    {toPersianDigits(selected.heightM)} متر
                  </span>
                </div>
                <div className="spec-grid__item">
                  <span className="spec-grid__label">نوع تابلو</span>
                  <span className="spec-grid__value">{selected.type}</span>
                </div>
                <div className="spec-grid__item">
                  <span className="spec-grid__label">دوره نمایش</span>
                  <span className="spec-grid__value">{selected.period}</span>
                </div>
                <div className="spec-grid__item">
                  <span className="spec-grid__label">هزینه</span>
                  <span className="spec-grid__value">
                    {selected.priceLabel}
                  </span>
                </div>
                <div
                  className="spec-grid__item"
                  style={{ gridColumn: "1 / -1" }}
                >
                  <span className="spec-grid__label">مخاطب و ترافیک</span>
                  <span className="spec-grid__value">
                    {selected.trafficLabel}
                  </span>
                </div>
              </div>

              <p className="billboard-panel__desc">{selected.description}</p>

              <div className="billboard-panel__foot">
                <button
                  type="button"
                  className="btn btn--gold btn--block"
                  onClick={handleReserve}
                >
                  درخواست رزرو این تابلو
                  <span className="btn__arrow" aria-hidden="true">
                    ←
                  </span>
                </button>
                <div className="billboard-panel__note">
                  {selected.isSample && (
                    <span className="sample-badge">داده نمونه</span>
                  )}
                  <span>آدرس: {selected.address}</span>
                </div>
              </div>
            </div>
          </aside>
        </Reveal>
      </div>
    </section>
  );
}
