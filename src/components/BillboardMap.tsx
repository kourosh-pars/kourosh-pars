"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { BrandPattern } from "@/components/BrandPattern";
import { BillboardGalleryArt } from "@/components/art/BillboardGalleryArt";
import { IconCompass, IconPin } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import { toPersianDigits } from "@/lib/fa";
import type { Billboard, BillboardImageKind } from "@/lib/types";

type Props = {
  billboards: Billboard[];
  source: "supabase" | "sample";
};

const MAP_W = 1000;
const MAP_H = 700;
const MIN_SCALE = 1;
const MAX_SCALE = 2.3;

const STATUS_LABEL: Record<Billboard["status"], string> = {
  available: "آماده اجاره",
  reserved: "رزرو شده",
  soon: "به‌زودی",
};

const KIND_LABEL: Record<BillboardImageKind, string> = {
  main: "نمای اصلی",
  front: "نمای روبه‌رو",
  side: "نمای کناری",
  context: "نمای محیطی",
};

const KIND_ORDER: BillboardImageKind[] = ["main", "front", "side", "context"];

type Camera = { scale: number; x: number; y: number };

function clampCamera(camera: Camera): Camera {
  const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, camera.scale));
  const minX = MAP_W - MAP_W * scale;
  const minY = MAP_H - MAP_H * scale;
  return {
    scale,
    x: Math.min(0, Math.max(minX, camera.x)),
    y: Math.min(0, Math.max(minY, camera.y)),
  };
}

function focusOn(mapX: number, mapY: number, scale: number): Camera {
  return clampCamera({
    scale,
    x: MAP_W / 2 - mapX * scale,
    y: MAP_H / 2 - mapY * scale,
  });
}

export function BillboardMap({ billboards, source }: Props) {
  const initial = useMemo(
    () => billboards.find((item) => item.featured) ?? billboards[0],
    [billboards],
  );

  const [selectedId, setSelectedId] = useState(initial?.id ?? "");
  const [activeKind, setActiveKind] = useState<BillboardImageKind>("main");
  const [camera, setCamera] = useState<Camera>({ scale: 1, x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const viewportRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const dragStart = useRef<{
    clientX: number;
    clientY: number;
    camera: Camera;
  } | null>(null);
  const didDrag = useRef(false);

  const selected = useMemo(
    () => billboards.find((item) => item.id === selectedId) ?? billboards[0],
    [billboards, selectedId],
  );

  const activeImage = useMemo(() => {
    const images = selected?.images ?? [];
    return images.find((image) => image.kind === activeKind) ?? images[0];
  }, [selected, activeKind]);

  const selectBillboard = useCallback((billboard: Billboard, focus = true) => {
    setSelectedId(billboard.id);
    setActiveKind("main");
    if (focus) {
      setCamera(focusOn(billboard.mapX, billboard.mapY, 1.55));
    }
  }, []);

  const zoomBy = useCallback((factor: number) => {
    setCamera((current) => {
      const centerX = (MAP_W / 2 - current.x) / current.scale;
      const centerY = (MAP_H / 2 - current.y) / current.scale;
      const nextScale = Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, current.scale * factor),
      );
      return clampCamera({
        scale: nextScale,
        x: MAP_W / 2 - centerX * nextScale,
        y: MAP_H / 2 - centerY * nextScale,
      });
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
    didDrag.current = false;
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
    if (Math.abs(dx) + Math.abs(dy) > 4) {
      didDrag.current = true;
    }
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

  const markers = useMemo(
    () =>
      billboards.map((billboard, index) => ({
        billboard,
        label: toPersianDigits(index + 1),
      })),
    [billboards],
  );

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
                  {toPersianDigits(billboards.length)} موقعیت
                  {source === "sample" ? " · داده نمونه" : " · داده زنده"}
                </span>
              </div>
            </div>

            <div
              ref={viewportRef}
              className={`map-shell__viewport ${dragging ? "is-dragging" : ""}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onDoubleClick={() => zoomBy(1.35)}
              aria-label="نقشه تعاملی تابلوهای تبلیغاتی شیراز"
            >
              <svg
                viewBox={`0 0 ${MAP_W} ${MAP_H}`}
                preserveAspectRatio="xMidYMid meet"
                role="application"
                aria-label="نقشه شهری شیراز با نشانگر تابلوهای تبلیغاتی"
              >
                <defs>
                  <linearGradient id="kp-map-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#0a2622" />
                    <stop offset="55%" stopColor="#071c1c" />
                    <stop offset="100%" stopColor="#0b1c2e" />
                  </linearGradient>
                  <radialGradient id="kp-map-spot" cx="52%" cy="44%" r="60%">
                    <stop offset="0%" stopColor="#1b3b52" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#071c1c" stopOpacity="0" />
                  </radialGradient>
                  <pattern
                    id="kp-map-grid"
                    width="50"
                    height="50"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M50 0 H0 V50"
                      fill="none"
                      stroke="#f6f3ea"
                      strokeOpacity="0.045"
                    />
                  </pattern>
                  <filter
                    id="kp-map-glow"
                    x="-50%"
                    y="-50%"
                    width="200%"
                    height="200%"
                  >
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <rect width={MAP_W} height={MAP_H} fill="url(#kp-map-bg)" />
                <rect width={MAP_W} height={MAP_H} fill="url(#kp-map-spot)" />
                <rect width={MAP_W} height={MAP_H} fill="url(#kp-map-grid)" />

                <g
                  className="map-camera"
                  transform={`translate(${camera.x} ${camera.y}) scale(${camera.scale})`}
                >
                  {/* Districts */}
                  <g>
                    <path
                      d="M60 110 L310 60 L470 170 L430 340 L230 400 L80 310 Z"
                      fill="#dcc46e"
                      fillOpacity="0.035"
                      stroke="#dcc46e"
                      strokeOpacity="0.16"
                    />
                    <path
                      d="M470 170 L760 90 L930 230 L860 420 L620 460 L430 340 Z"
                      fill="#17304f"
                      fillOpacity="0.28"
                      stroke="#dcc46e"
                      strokeOpacity="0.14"
                    />
                    <path
                      d="M230 400 L430 340 L620 460 L760 610 L480 665 L250 620 Z"
                      fill="#0c2b26"
                      fillOpacity="0.55"
                      stroke="#dcc46e"
                      strokeOpacity="0.14"
                    />
                    <path
                      d="M80 310 L230 400 L250 620 L90 590 L40 450 Z"
                      fill="#dcc46e"
                      fillOpacity="0.03"
                      stroke="#dcc46e"
                      strokeOpacity="0.12"
                    />
                    <path
                      d="M860 420 L930 230 L990 320 L980 560 L760 610 L620 460 Z"
                      fill="#17304f"
                      fillOpacity="0.22"
                      stroke="#dcc46e"
                      strokeOpacity="0.12"
                    />
                  </g>

                  {/* Dry river (Khoshk) */}
                  <path
                    d="M210 20 C 300 140, 390 230, 520 330 C 660 440, 800 520, 990 640"
                    stroke="#0d3340"
                    strokeWidth="30"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.8"
                  />
                  <path
                    d="M210 20 C 300 140, 390 230, 520 330 C 660 440, 800 520, 990 640"
                    stroke="#4e8a86"
                    strokeWidth="1.2"
                    strokeDasharray="10 12"
                    fill="none"
                    opacity="0.35"
                  />

                  {/* Secondary street mesh */}
                  <g
                    stroke="#f6f3ea"
                    strokeOpacity="0.08"
                    strokeWidth="1"
                    fill="none"
                  >
                    <path d="M150 200 L470 240 L760 200" />
                    <path d="M120 430 L360 470 L640 500 L880 470" />
                    <path d="M300 90 L340 360 L360 620" />
                    <path d="M600 90 L560 350 L540 660" />
                    <path d="M760 120 L800 380 L860 580" />
                    <path d="M120 560 L420 590 L700 570" />
                  </g>

                  {/* Main boulevards */}
                  <g fill="none" strokeLinecap="round">
                    <path
                      d="M40 250 C 200 270, 330 328, 438 338 C 560 348, 680 300, 840 300"
                      stroke="#dcc46e"
                      strokeOpacity="0.5"
                      strokeWidth="5"
                    />
                    <path
                      d="M100 520 C 290 484, 430 452, 512 430 C 640 402, 780 418, 1000 396"
                      stroke="#dcc46e"
                      strokeOpacity="0.45"
                      strokeWidth="4.5"
                    />
                    <path
                      d="M400 30 C 470 140, 560 218, 658 252 C 720 276, 760 330, 704 366"
                      stroke="#dcc46e"
                      strokeOpacity="0.42"
                      strokeWidth="4"
                    />
                    <path
                      d="M300 70 C 330 200, 362 320, 396 410 C 420 474, 470 548, 482 670"
                      stroke="#dcc46e"
                      strokeOpacity="0.4"
                      strokeWidth="4"
                    />
                    <path
                      d="M90 350 C 200 308, 280 274, 344 250 C 420 224, 470 198, 530 176"
                      stroke="#dcc46e"
                      strokeOpacity="0.35"
                      strokeWidth="3.5"
                    />
                    <path
                      d="M704 366 C 760 432, 842 486, 990 526"
                      stroke="#dcc46e"
                      strokeOpacity="0.35"
                      strokeWidth="3.5"
                    />
                    <path
                      d="M1000 120 C 920 158, 860 190, 792 208 C 700 230, 620 208, 560 150"
                      stroke="#dcc46e"
                      strokeOpacity="0.4"
                      strokeWidth="4.5"
                    />
                    <path
                      d="M180 130 C 330 170, 470 250, 600 360 C 710 452, 820 470, 950 440"
                      stroke="#5fa39a"
                      strokeOpacity="0.3"
                      strokeWidth="2.5"
                      strokeDasharray="2 8"
                    />
                  </g>

                  {/* Road labels */}
                  <g>
                    <text className="map-road-label" x="260" y="292">
                      بلوار چمران
                    </text>
                    <text className="map-road-label" x="560" y="414">
                      بلوار کریم‌خان زند
                    </text>
                    <text className="map-road-label" x="530" y="232">
                      بلوار دستغیب
                    </text>
                    <text className="map-road-label" x="304" y="472">
                      قصردشت
                    </text>
                    <text className="map-road-label" x="150" y="332">
                      بلوار ارم
                    </text>
                    <text className="map-road-label" x="782" y="462">
                      بلوار پاسداران
                    </text>
                    <text className="map-road-label" x="812" y="176">
                      بزرگراه شیراز–اصفهان
                    </text>
                    <text className="map-road-label" x="596" y="288">
                      بلوار مدرس
                    </text>
                    <text
                      className="map-road-label"
                      x="404"
                      y="130"
                      opacity="0.75"
                    >
                      رودخانه خشک
                    </text>
                  </g>

                  {/* Landmarks */}
                  <g>
                    {[
                      { x: 678, y: 118, label: "دروازه قرآن", anchor: "north" },
                      { x: 612, y: 236, label: "حافظیه", anchor: "east" },
                      { x: 300, y: 232, label: "باغ ارم", anchor: "east" },
                      { x: 376, y: 448, label: "باغ جنت", anchor: "west" },
                      { x: 556, y: 468, label: "بازار وکیل", anchor: "south" },
                      { x: 470, y: 488, label: "شاهچراغ", anchor: "south" },
                    ].map((landmark) => {
                      const anchor =
                        landmark.anchor === "north"
                          ? { dx: 0, dy: -14, textAnchor: "middle" as const }
                          : landmark.anchor === "east"
                            ? { dx: 10, dy: 4, textAnchor: "start" as const }
                            : landmark.anchor === "west"
                              ? { dx: -10, dy: 4, textAnchor: "end" as const }
                              : {
                                  dx: 0,
                                  dy: 20,
                                  textAnchor: "middle" as const,
                                };
                      return (
                        <g key={landmark.label}>
                          <rect
                            x={landmark.x - 3.5}
                            y={landmark.y - 3.5}
                            width="7"
                            height="7"
                            transform={`rotate(45 ${landmark.x} ${landmark.y})`}
                            fill="#dcc46e"
                            opacity="0.65"
                          />
                          <text
                            className="map-label map-label--landmark"
                            x={landmark.x + anchor.dx}
                            y={landmark.y + anchor.dy}
                            textAnchor={anchor.textAnchor}
                          >
                            {landmark.label}
                          </text>
                        </g>
                      );
                    })}
                  </g>

                  {/* District labels */}
                  <g>
                    <text className="map-label" x="150" y="166" opacity="0.5">
                      منطقه ۱
                    </text>
                    <text className="map-label" x="760" y="150" opacity="0.5">
                      منطقه ۳
                    </text>
                    <text className="map-label" x="700" y="560" opacity="0.5">
                      منطقه ۴
                    </text>
                    <text className="map-label" x="120" y="556" opacity="0.5">
                      منطقه ۲
                    </text>
                  </g>

                  {/* Compass */}
                  <g transform="translate(56 60)" opacity="0.75">
                    <circle r="24" stroke="#dcc46e" strokeOpacity="0.35" />
                    <circle r="18" stroke="#dcc46e" strokeOpacity="0.2" />
                    <path
                      d="M0 -16 L5 0 L0 16 L-5 0 Z"
                      fill="#dcc46e"
                      opacity="0.85"
                    />
                    <path d="M0 -16 L0 0 L-5 0 Z" fill="#17304f" />
                    <text
                      x="0"
                      y="-28"
                      textAnchor="middle"
                      fill="#dcc46e"
                      fontSize="9"
                      style={{ fontFamily: "var(--font-fa)" }}
                    >
                      شمال
                    </text>
                  </g>

                  {/* Markers */}
                  {markers.map(({ billboard, label }) => {
                    const isActive = billboard.id === selected.id;
                    const fill =
                      billboard.status === "available"
                        ? "#dcc46e"
                        : billboard.status === "reserved"
                          ? "#0b1c2e"
                          : "#9fb3ab";
                    const stroke =
                      billboard.status === "reserved" ? "#dcc46e" : "#0b1c2e";
                    const textFill =
                      billboard.status === "available" ? "#0a1829" : "#f6f3ea";
                    return (
                      <g
                        key={billboard.id}
                        className={`map-marker ${isActive ? "is-active" : ""}`}
                        transform={`translate(${billboard.mapX} ${billboard.mapY})`}
                        role="button"
                        tabIndex={0}
                        aria-label={`${billboard.code} — ${billboard.title} — ${STATUS_LABEL[billboard.status]}`}
                        aria-pressed={isActive}
                        onClick={(event) => {
                          event.stopPropagation();
                          if (!didDrag.current) {
                            selectBillboard(billboard);
                          }
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            selectBillboard(billboard);
                          }
                        }}
                      >
                        <circle r="30" fill="transparent" />
                        <circle
                          className="map-marker__halo"
                          r="24"
                          strokeWidth="1"
                          strokeDasharray="3 4"
                        />
                        {billboard.status === "available" && (
                          <circle
                            className="map-marker__pulse"
                            r="13"
                            fill="#dcc46e"
                            opacity="0.5"
                          />
                        )}
                        <g className="map-marker__shape">
                          <path
                            d="M0 17 L-11 4 A12.5 12.5 0 1 1 11 4 Z"
                            fill={fill}
                            stroke={stroke}
                            strokeWidth="1.6"
                          />
                          <text
                            className="map-marker__num"
                            y="-1.5"
                            style={{ fill: textFill }}
                          >
                            {label}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </g>
              </svg>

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
                برای جابه‌جایی نقشه بکشید · برای بزرگ‌نمایی دوبار کلیک کنید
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
                  {STATUS_LABEL[selected.status]}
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
                  <img src={activeImage.url} alt={activeImage.alt} />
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
                  {selected.isSample ? " · تصویرسازی نمونه" : ""}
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
