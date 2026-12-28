"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandPattern } from "@/components/BrandPattern";
import { BillboardGalleryArt } from "@/components/art/BillboardGalleryArt";
import { IconCompass, IconPin } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import { MapScene } from "@/components/map/MapScene";
import { MapMarker } from "@/components/map/MapMarker";
import {
  KIND_LABEL,
  KIND_ORDER,
  MAP_H,
  MAP_W,
  MAX_SCALE,
  MIN_SCALE,
  clampCamera,
  clampMapX,
  clampMapY,
  clientToMap,
  focusOn,
  type Camera,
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
  const [camera, setCamera] = useState<Camera>({ scale: 1, x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [draggingMarkerId, setDraggingMarkerId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>({ type: "idle" });

  const viewportRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const dragStart = useRef<{
    clientX: number;
    clientY: number;
    camera: Camera;
  } | null>(null);
  const markerDrag = useRef<{
    id: string;
    pointerId: number;
    moved: boolean;
    mapX: number;
    mapY: number;
  } | null>(null);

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
        setCamera(focusOn(billboard.mapX, billboard.mapY, 1.55));
      }
    },
    [],
  );

  const zoomBy = useCallback((factor: number) => {
    setCamera((current) => {
      const centerX = (MAP_W / 2 - current.x) / current.scale;
      const centerY = (MAP_H / 2 - current.y) / current.scale;
      const nextScale = Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, current.scale * factor),
      );
      return {
        scale: nextScale,
        x: MAP_W / 2 - centerX * nextScale,
        y: MAP_H / 2 - centerY * nextScale,
      };
    });
  }, []);

  const resetCamera = useCallback(() => {
    setCamera({ scale: 1, x: 0, y: 0 });
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const target = event.target as Element | null;
    if (target?.closest(".map-marker, .map-controls")) {
      return;
    }
    (event.currentTarget as HTMLDivElement).setPointerCapture(event.pointerId);
    dragStart.current = {
      clientX: event.clientX,
      clientY: event.clientY,
      camera,
    };
    setDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = dragStart.current;
    if (!start) return;
    const svg = viewportRef.current?.querySelector("svg");
    const ctm = svg?.getScreenCTM();
    const pixelToUser = ctm ? 1 / ctm.a : 1;
    const dx = (event.clientX - start.clientX) * pixelToUser;
    const dy = (event.clientY - start.clientY) * pixelToUser;
    setCamera(
      clampCamera({
        scale: start.camera.scale,
        x: start.camera.x + dx,
        y: start.camera.y + dy,
      }),
    );
  };

  const endDrag = () => {
    dragStart.current = null;
    setDragging(false);
  };

  /* ------------------------- Admin marker dragging ------------------------ */

  const persistPosition = useCallback(
    async (id: string, mapX: number, mapY: number) => {
      setSaveState({ type: "saving", id });
      try {
        const response = await fetch(`/api/admin/billboards/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mapX, mapY }),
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

  const handleMarkerPointerDown = (
    billboard: Billboard,
    event: ReactPointerEvent<SVGGElement>,
  ) => {
    event.stopPropagation();
    if (!isAdmin || !editMode || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    markerDrag.current = {
      id: billboard.id,
      pointerId: event.pointerId,
      moved: false,
      mapX: billboard.mapX,
      mapY: billboard.mapY,
    };
    setDraggingMarkerId(billboard.id);
    setSelectedId(billboard.id);
  };

  const handleMarkerPointerMove = (
    billboard: Billboard,
    event: ReactPointerEvent<SVGGElement>,
  ) => {
    const drag = markerDrag.current;
    if (!drag || drag.id !== billboard.id) return;
    const svg = viewportRef.current?.querySelector("svg");
    if (!svg) return;
    const point = clientToMap(svg, event.clientX, event.clientY, camera);
    const mapX = clampMapX(point.x);
    const mapY = clampMapY(point.y);
    drag.moved = true;
    drag.mapX = mapX;
    drag.mapY = mapY;
    setItems((current) =>
      current.map((item) =>
        item.id === billboard.id ? { ...item, mapX, mapY } : item,
      ),
    );
  };

  const handleMarkerPointerUp = (
    billboard: Billboard,
    event: ReactPointerEvent<SVGGElement>,
  ) => {
    const drag = markerDrag.current;
    if (!drag || drag.id !== billboard.id) return;
    markerDrag.current = null;
    setDraggingMarkerId(null);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // pointer capture may already be released
    }
    if (!drag.moved) return;
    void persistPosition(billboard.id, drag.mapX, drag.mapY);
  };

  const handleMarkerPointerCancel = () => {
    markerDrag.current = null;
    setDraggingMarkerId(null);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setCamera({ scale: 1, x: 0, y: 0 });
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
              ref={viewportRef}
              className={`map-shell__viewport ${dragging ? "is-dragging" : ""} ${
                editMode ? "is-editing" : ""
              }`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onDoubleClick={() => zoomBy(1.35)}
              aria-label="نقشه تعاملی تابلوهای تبلیغاتی شیراز"
            >
              <MapScene camera={camera}>
                {items.map((billboard, index) => (
                  <MapMarker
                    key={billboard.id}
                    billboard={billboard}
                    label={toPersianDigits(index + 1)}
                    active={billboard.id === selected.id}
                    dragging={draggingMarkerId === billboard.id}
                    draggable={editMode}
                    onSelect={() => selectBillboard(billboard, !editMode)}
                    onPointerDown={(event) =>
                      handleMarkerPointerDown(billboard, event)
                    }
                    onPointerMove={(event) =>
                      handleMarkerPointerMove(billboard, event)
                    }
                    onPointerUp={(event) =>
                      handleMarkerPointerUp(billboard, event)
                    }
                    onPointerCancel={handleMarkerPointerCancel}
                  />
                ))}
              </MapScene>

              <div
                className="map-controls"
                aria-label="کنترل‌های نقشه"
                onPointerDown={(event) => event.stopPropagation()}
                onDoubleClick={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  className="map-control-btn"
                  onClick={() => zoomBy(1.3)}
                  aria-label="بزرگ‌نمایی نقشه"
                  title="بزرگ‌نمایی"
                >
                  +
                </button>
                <button
                  type="button"
                  className="map-control-btn"
                  onClick={() => zoomBy(1 / 1.3)}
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
                  : "برای جابه‌جایی نقشه بکشید · برای بزرگ‌نمایی دوبار کلیک کنید"}
              </span>
              <span>
                <strong>{selected.code}</strong> انتخاب شده است
              </span>
            </div>
          </div>

          {/* Information panel */}
          <aside
            ref={panelRef}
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
