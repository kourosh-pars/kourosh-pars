"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as MapLibreMap, Marker } from "maplibre-gl";
import {
  SHIRAZ_CENTER,
  SHIRAZ_DEFAULT_ZOOM,
  SHIRAZ_MAX_BOUNDS,
  SHIRAZ_MAX_ZOOM,
  SHIRAZ_MIN_ZOOM,
  STATUS_LABEL,
} from "@/lib/map";
import {
  EMPTY_MAP_STYLE,
  buildOfflineStyle,
  buildOnlineStyle,
  loadOfflineMapData,
} from "@/lib/map-style";
import { toPersianDigits } from "@/lib/fa";
import type { Billboard, BillboardStatus } from "@/lib/types";

type MapLib = typeof import("maplibre-gl");
type BasemapMode = "online" | "offline";
type MapStatus = "loading" | "ready" | "error";

export type ShirazMapHandle = {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  focusOn: (lat: number, lng: number, zoom?: number) => void;
};

type Props = {
  billboards: Billboard[];
  selectedId?: string | null;
  editable?: boolean;
  initialFocus?: { lat: number; lng: number; zoom?: number } | null;
  ariaLabel?: string;
  className?: string;
  onSelect?: (id: string) => void;
  onMarkerDragStart?: (id: string) => void;
  onMarkerDrag?: (id: string, lat: number, lng: number) => void;
  onMarkerDragEnd?: (id: string, lat: number, lng: number) => void;
  ref?: Ref<ShirazMapHandle>;
};

type MapApi = { lib: MapLib; map: MapLibreMap };

type Handlers = {
  onSelect?: (id: string) => void;
  onMarkerDragStart?: (id: string) => void;
  onMarkerDrag?: (id: string, lat: number, lng: number) => void;
  onMarkerDragEnd?: (id: string, lat: number, lng: number) => void;
};

type MarkerEntry = {
  marker: Marker;
  element: HTMLButtonElement;
  numberEl: SVGTextElement;
  pinPath: SVGPathElement;
  pulse: SVGCircleElement;
  dragging: boolean;
  suppressClick: boolean;
};

const STATUS_COLORS: Record<
  BillboardStatus,
  { fill: string; stroke: string; text: string }
> = {
  available: { fill: "#dcc46e", stroke: "#0b1c2e", text: "#0a1829" },
  reserved: { fill: "#0b1c2e", stroke: "#dcc46e", text: "#f6f3ea" },
  soon: { fill: "#9fb3ab", stroke: "#0b1c2e", text: "#f6f3ea" },
};

const MARKER_MARKUP = `
<svg class="map-marker__svg" viewBox="-28 -28 56 56" aria-hidden="true" focusable="false">
  <circle class="map-marker__hit" r="28" fill="transparent"></circle>
  <circle class="map-marker__halo" r="24" stroke-width="1" stroke-dasharray="3 4"></circle>
  <circle class="map-marker__pulse" r="13" fill="#dcc46e" opacity="0.5"></circle>
  <g class="map-marker__shape">
    <path class="map-marker__pin" d="M0 17 L-11 4 A12.5 12.5 0 1 1 11 4 Z" stroke-width="1.6"></path>
    <text class="map-marker__num" y="-1.5"></text>
  </g>
</svg>`;

function createMarkerElement() {
  const element = document.createElement("button");
  element.type = "button";
  element.className = "map-marker";
  element.innerHTML = MARKER_MARKUP;
  const numberEl = element.querySelector<SVGTextElement>(".map-marker__num");
  const pinPath = element.querySelector<SVGPathElement>(".map-marker__pin");
  const pulse = element.querySelector<SVGCircleElement>(".map-marker__pulse");
  if (!numberEl || !pinPath || !pulse) {
    throw new Error("Marker template is incomplete");
  }
  return { element, numberEl, pinPath, pulse };
}

function updateMarker(
  entry: MarkerEntry,
  billboard: Billboard,
  index: number,
  active: boolean,
  editable: boolean,
) {
  const colors = STATUS_COLORS[billboard.status];
  entry.pinPath.setAttribute("fill", colors.fill);
  entry.pinPath.setAttribute("stroke", colors.stroke);
  entry.numberEl.style.fill = colors.text;
  entry.numberEl.textContent = toPersianDigits(index + 1);
  entry.pulse.style.display = billboard.status === "available" ? "" : "none";
  entry.element.classList.toggle("is-active", active);
  entry.element.classList.toggle("is-draggable", editable);
  entry.element.dataset.status = billboard.status;
  entry.element.setAttribute("aria-pressed", active ? "true" : "false");
  entry.element.setAttribute(
    "aria-label",
    `${billboard.code} — ${billboard.title} — ${STATUS_LABEL[billboard.status]}`,
  );
  entry.marker.setDraggable(editable);
  if (!entry.dragging) {
    entry.marker.setLngLat([billboard.lng, billboard.lat]);
  }
}

export function ShirazMap({
  billboards,
  selectedId = null,
  editable = false,
  initialFocus = null,
  ariaLabel = "نقشه تعاملی شیراز",
  className = "",
  onSelect,
  onMarkerDragStart,
  onMarkerDrag,
  onMarkerDragEnd,
  ref,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<Map<string, MarkerEntry>>(new Map());
  const handlersRef = useRef<Handlers>({});
  const modeRef = useRef<BasemapMode>("online");

  const [mapApi, setMapApi] = useState<MapApi | null>(null);
  const [mode, setMode] = useState<BasemapMode>("online");
  const [status, setStatus] = useState<MapStatus>("loading");
  const [fallback, setFallback] = useState(false);

  const [initialView] = useState(() => {
    if (
      initialFocus &&
      Number.isFinite(initialFocus.lat) &&
      Number.isFinite(initialFocus.lng)
    ) {
      return {
        center: [initialFocus.lng, initialFocus.lat] as [number, number],
        zoom: initialFocus.zoom ?? 13.2,
      };
    }
    return { center: SHIRAZ_CENTER, zoom: SHIRAZ_DEFAULT_ZOOM };
  });

  /* Keep the latest callbacks reachable from MapLibre's long-lived listeners. */
  useEffect(() => {
    handlersRef.current = {
      onSelect,
      onMarkerDragStart,
      onMarkerDrag,
      onMarkerDragEnd,
    };
  }, [onSelect, onMarkerDragStart, onMarkerDrag, onMarkerDragEnd]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  /* ------------------------------- Map boot ------------------------------ */

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const entries = markersRef.current;

    let cancelled = false;
    let map: MapLibreMap | null = null;
    let removeOfflineListener: (() => void) | null = null;

    const boot = async () => {
      try {
        const lib = await import("maplibre-gl");
        if (cancelled) return;
        lib.setWorkerUrl(
          new URL("/maplibre/maplibre-gl-worker.mjs", window.location.origin).href,
        );

        const startsOffline =
          typeof navigator !== "undefined" && navigator.onLine === false;
        if (startsOffline) {
          setFallback(true);
          setMode("offline");
        }

        const instance = new lib.Map({
          container,
          style: EMPTY_MAP_STYLE,
          center: initialView.center,
          zoom: initialView.zoom,
          minZoom: SHIRAZ_MIN_ZOOM,
          maxZoom: SHIRAZ_MAX_ZOOM,
          maxBounds: SHIRAZ_MAX_BOUNDS,
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
          pitch: 0,
          bearing: 0,
          maxPitch: 0,
          renderWorldCopies: false,
        });
        map = instance;

        if (cancelled) {
          instance.remove();
          map = null;
          return;
        }

        const handleBrowserOffline = () => {
          if (modeRef.current === "offline") return;
          modeRef.current = "offline";
          setFallback(true);
          setStatus("loading");
          setMode("offline");
        };
        window.addEventListener("offline", handleBrowserOffline);
        removeOfflineListener = () =>
          window.removeEventListener("offline", handleBrowserOffline);

        setMapApi({ lib, map: instance });
      } catch {
        if (!cancelled) setStatus("error");
      }
    };
    void boot();

    return () => {
      cancelled = true;
      removeOfflineListener?.();
      for (const entry of entries.values()) {
        entry.marker.remove();
      }
      entries.clear();
      if (map) {
        map.remove();
        map = null;
      }
    };
  }, [initialView]);

  /* ----------------------------- Basemap style --------------------------- */

  useEffect(() => {
    if (!mapApi) return;
    const { map } = mapApi;
    let cancelled = false;
    let settled = false;
    let errorCount = 0;
    const timers: number[] = [];
    const cleanups: Array<() => void> = [];

    const finish = () => {
      if (cancelled || settled) return;
      settled = true;
      cleanups.forEach((cleanup) => cleanup());
      setStatus("ready");
    };

    const apply = async () => {
      if (mode === "offline") {
        try {
          const data = await loadOfflineMapData();
          if (cancelled) return;
          const onIdle = () => finish();
          map.on("idle", onIdle);
          cleanups.push(() => map.off("idle", onIdle));
          map.setStyle(buildOfflineStyle(data), { diff: false });
          timers.push(
            window.setTimeout(() => {
              if (!cancelled && !settled) {
                settled = true;
                setStatus("ready");
              }
            }, 4000),
          );
        } catch {
          if (!cancelled) setStatus("error");
        }
        return;
      }

      const triggerFallback = () => {
        if (cancelled || settled) return;
        settled = true;
        cleanups.forEach((cleanup) => cleanup());
        setFallback(true);
        setStatus("loading");
        setMode("offline");
      };
      const onIdle = () => finish();
      const onError = () => {
        if (cancelled || settled) return;
        errorCount += 1;
        if (errorCount >= 4) triggerFallback();
      };
      map.on("idle", onIdle);
      map.on("error", onError);
      cleanups.push(() => {
        map.off("idle", onIdle);
        map.off("error", onError);
      });
      timers.push(window.setTimeout(triggerFallback, 9000));
      map.setStyle(buildOnlineStyle(), { diff: false });
    };
    void apply();

    return () => {
      cancelled = true;
      cleanups.forEach((cleanup) => cleanup());
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [mapApi, mode]);

  /* ------------------------------- Markers ------------------------------- */

  useEffect(() => {
    if (!mapApi) return;
    const { lib, map } = mapApi;
    const entries = markersRef.current;
    const nextIds = new Set<string>();

    billboards.forEach((billboard, index) => {
      if (!Number.isFinite(billboard.lat) || !Number.isFinite(billboard.lng)) {
        return;
      }
      nextIds.add(billboard.id);
      let entry = entries.get(billboard.id);
      if (!entry) {
        const { element, numberEl, pinPath, pulse } = createMarkerElement();
        const id = billboard.id;
        const record: MarkerEntry = {
          marker: null as unknown as Marker,
          element,
          numberEl,
          pinPath,
          pulse,
          dragging: false,
          suppressClick: false,
        };
        element.addEventListener("click", (event) => {
          event.stopPropagation();
          if (record.suppressClick) return;
          handlersRef.current.onSelect?.(id);
        });
        const marker = new lib.Marker({
          element,
          anchor: "center",
          draggable: false,
        });
        marker.setLngLat([billboard.lng, billboard.lat]).addTo(map);
        marker.on("dragstart", () => {
          record.dragging = true;
          record.suppressClick = true;
          record.element.classList.add("is-dragging");
          handlersRef.current.onMarkerDragStart?.(id);
        });
        marker.on("drag", () => {
          const lngLat = marker.getLngLat();
          handlersRef.current.onMarkerDrag?.(id, lngLat.lat, lngLat.lng);
        });
        marker.on("dragend", () => {
          const lngLat = marker.getLngLat();
          record.dragging = false;
          record.element.classList.remove("is-dragging");
          handlersRef.current.onMarkerDragEnd?.(id, lngLat.lat, lngLat.lng);
          window.setTimeout(() => {
            record.suppressClick = false;
          }, 0);
        });
        record.marker = marker;
        entries.set(id, record);
        entry = record;
      }
      updateMarker(
        entry,
        billboard,
        index,
        billboard.id === selectedId,
        editable,
      );
    });

    for (const [id, entry] of entries) {
      if (!nextIds.has(id)) {
        entry.marker.remove();
        entries.delete(id);
      }
    }
  }, [mapApi, billboards, selectedId, editable]);

  /* ------------------------------- Controls ------------------------------ */

  useImperativeHandle(
    ref,
    () => ({
      zoomIn: () => {
        if (!mapApi) return;
        const map = mapApi.map;
        map.easeTo({
          zoom: Math.min(SHIRAZ_MAX_ZOOM, map.getZoom() + 1),
          duration: 240,
        });
      },
      zoomOut: () => {
        if (!mapApi) return;
        const map = mapApi.map;
        map.easeTo({
          zoom: Math.max(SHIRAZ_MIN_ZOOM, map.getZoom() - 1),
          duration: 240,
        });
      },
      resetView: () => {
        mapApi?.map.easeTo({
          center: SHIRAZ_CENTER,
          zoom: SHIRAZ_DEFAULT_ZOOM,
          bearing: 0,
          pitch: 0,
          duration: 500,
        });
      },
      focusOn: (lat, lng, zoom = 13.2) => {
        mapApi?.map.easeTo({
          center: [lng, lat],
          zoom,
          bearing: 0,
          pitch: 0,
          duration: 550,
        });
      },
    }),
    [mapApi],
  );

  const handleToggleMode = () => {
    const next: BasemapMode = mode === "online" ? "offline" : "online";
    setFallback(false);
    setStatus("loading");
    setMode(next);
  };

  return (
    <div
      className={`kp-map ${className}`.trim()}
      data-mode={mode}
      data-status={status}
    >
      <div
        ref={containerRef}
        className="kp-map__canvas"
        role="application"
        aria-label={ariaLabel}
      />

      <div className="kp-map__top">
        <button
          type="button"
          className="map-mode-btn"
          onClick={handleToggleMode}
          aria-label={
            mode === "online"
              ? "نقشه آنلاین فعال است؛ برای نمایش نقشه آفلاین شیراز کلیک کنید"
              : "نقشه آفلاین فعال است؛ برای نمایش نقشه آنلاین کلیک کنید"
          }
          title={
            mode === "online"
              ? "تغییر به نقشه آفلاین شیراز"
              : "تغییر به نقشه آنلاین"
          }
        >
          <span className="map-mode-btn__dot" aria-hidden="true" />
          <span>{mode === "online" ? "نقشه آنلاین" : "نقشه آفلاین"}</span>
        </button>
        {fallback && (
          <span className="map-fallback-note" role="status">
            نقشه آنلاین در دسترس نیست؛ نسخهٔ آفلاین شیراز نمایش داده می‌شود.
          </span>
        )}
      </div>

      {status === "loading" && (
        <div className="map-loading" role="status" aria-live="polite">
          <span className="map-loading__spinner" aria-hidden="true" />
          <span>در حال بارگذاری نقشه…</span>
        </div>
      )}

      {status === "error" && (
        <div className="map-error" role="alert">
          بارگذاری نقشه ممکن نشد. اتصال شبکه یا فایل نقشهٔ آفلاین را بررسی کنید.
        </div>
      )}

      <div className="map-attribution" dir="ltr">
        ©{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
        >
          OpenStreetMap
        </a>{" "}
        contributors
        {mode === "online" ? (
          <>
            {" · "}
            <a href="https://openfreemap.org" target="_blank" rel="noreferrer">
              OpenFreeMap
            </a>
          </>
        ) : null}
      </div>
    </div>
  );
}
