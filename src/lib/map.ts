import type {
  BillboardImageKind,
  BillboardStatus,
} from "@/lib/types";

export const MAP_W = 1000;
export const MAP_H = 700;
export const MIN_SCALE = 1;
export const MAX_SCALE = 2.3;

export type Camera = { scale: number; x: number; y: number };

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

export function clampCamera(camera: Camera): Camera {
  const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, camera.scale));
  const minX = MAP_W - MAP_W * scale;
  const minY = MAP_H - MAP_H * scale;
  return {
    scale,
    x: Math.min(0, Math.max(minX, camera.x)),
    y: Math.min(0, Math.max(minY, camera.y)),
  };
}

export function focusOn(mapX: number, mapY: number, scale: number): Camera {
  return clampCamera({
    scale,
    x: MAP_W / 2 - mapX * scale,
    y: MAP_H / 2 - mapY * scale,
  });
}

export function clampMapX(value: number): number {
  return Math.min(MAP_W, Math.max(0, Math.round(value)));
}

export function clampMapY(value: number): number {
  return Math.min(MAP_H, Math.max(0, Math.round(value)));
}

/**
 * Converts a viewport pointer coordinate to map coordinates (0-1000 x 0-700),
 * taking the current camera transform into account.
 */
export function clientToMap(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number,
  camera: Camera,
): { x: number; y: number } {
  const rect = svg.getBoundingClientRect();
  const scale = Math.min(rect.width / MAP_W, rect.height / MAP_H);
  const offsetX = (rect.width - MAP_W * scale) / 2;
  const offsetY = (rect.height - MAP_H * scale) / 2;
  const svgX = (clientX - rect.left - offsetX) / scale;
  const svgY = (clientY - rect.top - offsetY) / scale;
  return {
    x: (svgX - camera.x) / camera.scale,
    y: (svgY - camera.y) / camera.scale,
  };
}
