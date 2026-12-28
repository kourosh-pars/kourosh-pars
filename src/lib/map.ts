import type { BillboardImageKind, BillboardStatus } from "@/lib/types";

export const STATUS_LABEL: Record<BillboardStatus, string> = {
  available: "آماده اجاره",
  reserved: "رزرو شده",
  soon: "به‌زودی",
};

export const STATUS_ORDER: BillboardStatus[] = [
  "available",
  "reserved",
  "soon",
];

export const KIND_LABEL: Record<BillboardImageKind, string> = {
  main: "نمای اصلی",
  front: "نمای روبه‌رو",
  side: "نمای کناری",
  context: "نمای محیطی",
};

export const KIND_ORDER: BillboardImageKind[] = [
  "main",
  "front",
  "side",
  "context",
];

export const KIND_SLUG_LABEL: Record<BillboardImageKind, string> = {
  main: "اصلی",
  front: "روبه‌رو",
  side: "از زاویه کنار",
  context: "محیطی",
};

/* ------------------------------ Geographic map ---------------------------- */

/** [lng, lat] — the geographic centre of the map around Shiraz. */
export const SHIRAZ_CENTER: [number, number] = [52.545, 29.628];
export const SHIRAZ_DEFAULT_ZOOM = 11.15;
export const SHIRAZ_MIN_ZOOM = 9;
export const SHIRAZ_MAX_ZOOM = 18;

/** Keeps the camera around the greater Shiraz area on both basemaps. */
export const SHIRAZ_MAX_BOUNDS: [[number, number], [number, number]] = [
  [52.31, 29.4],
  [52.79, 29.86],
];

/**
 * Bounding box that maps the legacy 0–1000 × 0–700 coordinates onto lat/lng.
 * `lat`/`lng` are the source of truth for markers; these helpers keep the
 * legacy fields consistent whenever a position is edited or dragged.
 */
export const SHIRAZ_MAP_BOUNDS = {
  north: 29.71,
  south: 29.54,
  west: 52.43,
  east: 52.66,
};

export const LEGACY_MAP_W = 1000;
export const LEGACY_MAP_H = 700;

export function geoToLegacyMap(lat: number, lng: number) {
  const { north, south, west, east } = SHIRAZ_MAP_BOUNDS;
  const x = ((lng - west) / (east - west)) * LEGACY_MAP_W;
  const y = ((north - lat) / (north - south)) * LEGACY_MAP_H;
  return {
    mapX: Math.min(LEGACY_MAP_W, Math.max(0, Math.round(x))),
    mapY: Math.min(LEGACY_MAP_H, Math.max(0, Math.round(y))),
  };
}

export function legacyMapToGeo(mapX: number, mapY: number) {
  const { north, south, west, east } = SHIRAZ_MAP_BOUNDS;
  return {
    lat: north - (mapY / LEGACY_MAP_H) * (north - south),
    lng: west + (mapX / LEGACY_MAP_W) * (east - west),
  };
}

export function roundGeo(lat: number, lng: number) {
  return {
    lat: Math.round(lat * 1_000_000) / 1_000_000,
    lng: Math.round(lng * 1_000_000) / 1_000_000,
  };
}
