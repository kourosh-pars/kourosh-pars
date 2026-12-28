import type {
  FeatureCollection,
  LineString,
  Point,
  Polygon,
} from "geojson";
import type { StyleSpecification } from "maplibre-gl";

/**
 * Shared map styling for the online (OpenFreeMap / OpenMapTiles vector tiles)
 * and offline (bundled Shiraz GeoJSON snapshot) basemaps.
 *
 * Map data © OpenStreetMap contributors, ODbL 1.0.
 */

export type OfflineMapData = {
  meta: { city: string; source: string; generatedAt: string };
  /** Compact flat arrays are [lat, lng, lat, lng, …]. */
  roads: { r: number; n?: string; p: number[] }[];
  waterLines: number[][];
  /** Each entry is a polygon made of one outer ring and optional holes. */
  waterPolys: number[][][];
  greenPolys: number[][][];
  boundaries: { a: number; n: string; p: number[] }[];
  labels: { n: string; a: number; o: number; k: number }[];
};

const COLORS = {
  background: "#071c1c",
  urban: "#0d2623",
  green: "#123a2f",
  greenEdge: "#1d4f40",
  water: "#0e3442",
  waterLine: "#2c6674",
  gold: "#dcc46e",
  roadMajor: "#dcc46e",
  roadSecondary: "#89b3a4",
  roadTertiary: "#5d8a7e",
  roadMinor: "#f6f3ea",
  casing: "#041214",
  label: "#f6f3ea",
  halo: "rgba(7, 28, 28, 0.92)",
} as const;

const ONLINE_GLYPHS =
  "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";
const OFFLINE_GLYPHS = "/map/fonts/{fontstack}/{range}.pbf";
const ONLINE_FONT = ["Noto Sans Regular"];
const OFFLINE_FONT = ["NotoSansRegular"];

const ONLINE_TILEJSON = "https://tiles.openfreemap.org/planet";

/** Minimal style shown for the few milliseconds before the active style loads. */
export const EMPTY_MAP_STYLE: StyleSpecification = {
  version: 8,
  name: "Kourosh Pars — map base",
  sources: {},
  layers: [
    {
      id: "background",
      type: "background",
      paint: { "background-color": COLORS.background },
    },
  ],
};

function flatToLngLat(flat: number[]): [number, number][] {
  const coords: [number, number][] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) {
    coords.push([flat[i + 1], flat[i]]);
  }
  return coords;
}

function lineFeatures(
  lines: number[][],
  properties: (
    index: number,
  ) => Record<string, string | number | undefined> = () => ({}),
): FeatureCollection<LineString> {
  return {
    type: "FeatureCollection",
    features: lines
      .map((flat, index) => ({
        type: "Feature" as const,
        properties: properties(index),
        geometry: {
          type: "LineString" as const,
          coordinates: flatToLngLat(flat),
        },
      }))
      .filter((feature) => feature.geometry.coordinates.length >= 2),
  };
}

function polygonFeatures(
  polygons: number[][][],
): FeatureCollection<Polygon> {
  return {
    type: "FeatureCollection",
    features: polygons
      .map((rings) => ({
        type: "Feature" as const,
        properties: {},
        geometry: {
          type: "Polygon" as const,
          coordinates: rings.map((ring) => {
            const coords = flatToLngLat(ring);
            if (coords.length > 0) {
              const first = coords[0];
              const last = coords[coords.length - 1];
              if (first[0] !== last[0] || first[1] !== last[1]) {
                coords.push([first[0], first[1]]);
              }
            }
            return coords;
          }),
        },
      }))
      .filter(
        (feature) =>
          feature.geometry.coordinates[0] &&
          feature.geometry.coordinates[0].length >= 4,
      ),
  };
}

/* --------------------------------- Online --------------------------------- */

export function buildOnlineStyle(): StyleSpecification {
  return {
    version: 8,
    name: "Kourosh Pars — OpenFreeMap",
    glyphs: ONLINE_GLYPHS,
    sources: {
      openmaptiles: {
        type: "vector",
        url: ONLINE_TILEJSON,
        attribution: "© OpenFreeMap © OpenStreetMap contributors",
      },
    },
    layers: [
      {
        id: "background",
        type: "background",
        paint: { "background-color": COLORS.background },
      },
      {
        id: "landuse-urban",
        type: "fill",
        source: "openmaptiles",
        "source-layer": "landuse",
        filter: [
          "match",
          ["get", "class"],
          ["residential", "commercial", "industrial", "retail"],
          true,
          false,
        ],
        paint: { "fill-color": COLORS.urban, "fill-opacity": 0.85 },
      },
      {
        id: "landcover",
        type: "fill",
        source: "openmaptiles",
        "source-layer": "landcover",
        filter: [
          "match",
          ["get", "class"],
          ["wood", "grass", "farmland", "wetland"],
          true,
          false,
        ],
        paint: { "fill-color": COLORS.green, "fill-opacity": 0.72 },
      },
      {
        id: "park",
        type: "fill",
        source: "openmaptiles",
        "source-layer": "park",
        paint: { "fill-color": COLORS.green, "fill-opacity": 0.9 },
      },
      {
        id: "water",
        type: "fill",
        source: "openmaptiles",
        "source-layer": "water",
        paint: { "fill-color": COLORS.water },
      },
      {
        id: "waterway",
        type: "line",
        source: "openmaptiles",
        "source-layer": "waterway",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": COLORS.waterLine,
          "line-width": [
            "interpolate",
            ["linear"],
            ["zoom"],
            10,
            0.4,
            15,
            2.2,
          ],
        },
      },
      {
        id: "boundary",
        type: "line",
        source: "openmaptiles",
        "source-layer": "boundary",
        filter: [
          "match",
          ["get", "admin_level"],
          [2, 4, 6, 8],
          true,
          false,
        ],
        paint: {
          "line-color": COLORS.gold,
          "line-opacity": 0.22,
          "line-width": [
            "interpolate",
            ["linear"],
            ["zoom"],
            8,
            0.4,
            13,
            1.2,
          ],
          "line-dasharray": [4, 3],
        },
      },
      {
        id: "road-major-casing",
        type: "line",
        source: "openmaptiles",
        "source-layer": "transportation",
        minzoom: 9,
        filter: [
          "all",
          [
            "match",
            ["geometry-type"],
            ["LineString", "MultiLineString"],
            true,
            false,
          ],
          [
            "match",
            ["get", "class"],
            ["motorway", "trunk", "primary"],
            true,
            false,
          ],
        ],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": COLORS.casing,
          "line-opacity": 0.75,
          "line-width": [
            "interpolate",
            ["exponential", 1.5],
            ["zoom"],
            9,
            1.2,
            13,
            4,
            17,
            11,
          ],
        },
      },
      {
        id: "road-major",
        type: "line",
        source: "openmaptiles",
        "source-layer": "transportation",
        minzoom: 9,
        filter: [
          "all",
          [
            "match",
            ["geometry-type"],
            ["LineString", "MultiLineString"],
            true,
            false,
          ],
          [
            "match",
            ["get", "class"],
            ["motorway", "trunk", "primary"],
            true,
            false,
          ],
        ],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": COLORS.roadMajor,
          "line-opacity": 0.78,
          "line-width": [
            "interpolate",
            ["exponential", 1.5],
            ["zoom"],
            9,
            0.6,
            13,
            2,
            17,
            6.5,
          ],
        },
      },
      {
        id: "road-medium-casing",
        type: "line",
        source: "openmaptiles",
        "source-layer": "transportation",
        minzoom: 10,
        filter: [
          "all",
          [
            "match",
            ["geometry-type"],
            ["LineString", "MultiLineString"],
            true,
            false,
          ],
          [
            "match",
            ["get", "class"],
            ["secondary", "tertiary"],
            true,
            false,
          ],
        ],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": COLORS.casing,
          "line-opacity": 0.6,
          "line-width": [
            "interpolate",
            ["exponential", 1.5],
            ["zoom"],
            10,
            0.6,
            14,
            2.4,
            18,
            8,
          ],
        },
      },
      {
        id: "road-medium",
        type: "line",
        source: "openmaptiles",
        "source-layer": "transportation",
        minzoom: 10,
        filter: [
          "all",
          [
            "match",
            ["geometry-type"],
            ["LineString", "MultiLineString"],
            true,
            false,
          ],
          [
            "match",
            ["get", "class"],
            ["secondary", "tertiary"],
            true,
            false,
          ],
        ],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": [
            "match",
            ["get", "class"],
            "secondary",
            COLORS.roadSecondary,
            COLORS.roadTertiary,
          ],
          "line-opacity": 0.68,
          "line-width": [
            "interpolate",
            ["exponential", 1.5],
            ["zoom"],
            10,
            0.3,
            14,
            1.2,
            18,
            4.5,
          ],
        },
      },
      {
        id: "road-minor",
        type: "line",
        source: "openmaptiles",
        "source-layer": "transportation",
        minzoom: 12,
        filter: [
          "all",
          [
            "match",
            ["geometry-type"],
            ["LineString", "MultiLineString"],
            true,
            false,
          ],
          [
            "match",
            ["get", "class"],
            ["minor", "service", "track"],
            true,
            false,
          ],
        ],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": COLORS.roadMinor,
          "line-opacity": 0.22,
          "line-width": [
            "interpolate",
            ["exponential", 1.5],
            ["zoom"],
            12,
            0.35,
            15,
            1,
            18,
            3.5,
          ],
        },
      },
      {
        id: "road-labels",
        type: "symbol",
        source: "openmaptiles",
        "source-layer": "transportation_name",
        minzoom: 13.5,
        filter: [
          "match",
          ["get", "class"],
          ["motorway", "trunk", "primary", "secondary", "tertiary", "minor"],
          true,
          false,
        ],
        layout: {
          "symbol-placement": "line",
          "text-field": ["coalesce", ["get", "name:fa"], ["get", "name"]],
          "text-font": ONLINE_FONT,
          "text-size": [
            "interpolate",
            ["linear"],
            ["zoom"],
            13.5,
            9,
            17,
            12,
          ],
          "symbol-spacing": 350,
          "text-max-angle": 30,
        },
        paint: {
          "text-color": "rgba(246, 243, 234, 0.58)",
          "text-halo-color": COLORS.halo,
          "text-halo-width": 1.2,
        },
      },
      {
        id: "place-major",
        type: "symbol",
        source: "openmaptiles",
        "source-layer": "place",
        filter: ["match", ["get", "class"], ["city", "town"], true, false],
        layout: {
          "text-field": ["coalesce", ["get", "name:fa"], ["get", "name"]],
          "text-font": ONLINE_FONT,
          "text-size": [
            "interpolate",
            ["linear"],
            ["zoom"],
            8,
            11,
            12,
            15,
            16,
            20,
          ],
          "text-max-width": 8,
          "text-padding": 4,
        },
        paint: {
          "text-color": COLORS.label,
          "text-halo-color": COLORS.halo,
          "text-halo-width": 1.6,
        },
      },
      {
        id: "place-minor",
        type: "symbol",
        source: "openmaptiles",
        "source-layer": "place",
        minzoom: 11,
        filter: [
          "match",
          ["get", "class"],
          ["suburb", "quarter", "neighbourhood", "village", "hamlet"],
          true,
          false,
        ],
        layout: {
          "text-field": ["coalesce", ["get", "name:fa"], ["get", "name"]],
          "text-font": ONLINE_FONT,
          "text-size": [
            "interpolate",
            ["linear"],
            ["zoom"],
            11,
            10,
            14,
            12.5,
            17,
            15,
          ],
          "text-max-width": 8,
        },
        paint: {
          "text-color": "rgba(220, 196, 110, 0.78)",
          "text-halo-color": COLORS.halo,
          "text-halo-width": 1.2,
        },
      },
    ],
  };
}

/* --------------------------------- Offline -------------------------------- */

export function buildOfflineStyle(data: OfflineMapData): StyleSpecification {
  const roads = lineFeatures(
    data.roads.map((road) => road.p),
    (index) => {
      const road = data.roads[index];
      const properties: Record<string, string | number> = { r: road.r };
      if (road.n) properties.n = road.n;
      return properties;
    },
  );

  const waterLines = lineFeatures(data.waterLines);
  const waterPolys = polygonFeatures(data.waterPolys);
  const greenPolys = polygonFeatures(data.greenPolys);
  const boundaries = lineFeatures(
    data.boundaries.map((boundary) => boundary.p),
    (index) => ({ a: data.boundaries[index].a }),
  );
  const labels: FeatureCollection<Point> = {
    type: "FeatureCollection",
    features: data.labels.map((label) => ({
      type: "Feature",
      properties: { n: label.n, k: label.k },
      geometry: { type: "Point", coordinates: [label.o, label.a] },
    })),
  };

  return {
    version: 8,
    name: "Kourosh Pars — Shiraz Offline",
    glyphs: OFFLINE_GLYPHS,
    sources: {
      "shiraz-green": { type: "geojson", data: greenPolys },
      "shiraz-water": { type: "geojson", data: waterPolys },
      "shiraz-waterways": { type: "geojson", data: waterLines },
      "shiraz-boundaries": { type: "geojson", data: boundaries },
      "shiraz-roads": { type: "geojson", data: roads },
      "shiraz-labels": { type: "geojson", data: labels },
    },
    layers: [
      {
        id: "background",
        type: "background",
        paint: { "background-color": COLORS.background },
      },
      {
        id: "offline-green",
        type: "fill",
        source: "shiraz-green",
        paint: { "fill-color": COLORS.green, "fill-opacity": 0.9 },
      },
      {
        id: "offline-green-edge",
        type: "line",
        source: "shiraz-green",
        paint: {
          "line-color": COLORS.greenEdge,
          "line-opacity": 0.55,
          "line-width": 0.7,
        },
      },
      {
        id: "offline-water",
        type: "fill",
        source: "shiraz-water",
        paint: { "fill-color": COLORS.water },
      },
      {
        id: "offline-waterways",
        type: "line",
        source: "shiraz-waterways",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": COLORS.waterLine,
          "line-opacity": 0.85,
          "line-width": [
            "interpolate",
            ["linear"],
            ["zoom"],
            10,
            0.6,
            15,
            2.4,
          ],
        },
      },
      {
        id: "offline-boundaries",
        type: "line",
        source: "shiraz-boundaries",
        paint: {
          "line-color": COLORS.gold,
          "line-opacity": 0.22,
          "line-width": [
            "interpolate",
            ["linear"],
            ["zoom"],
            9,
            0.5,
            14,
            1.4,
          ],
          "line-dasharray": [4, 3],
        },
      },
      {
        id: "offline-road-major-casing",
        type: "line",
        source: "shiraz-roads",
        minzoom: 9,
        filter: ["<=", ["get", "r"], 1],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": COLORS.casing,
          "line-opacity": 0.8,
          "line-width": [
            "interpolate",
            ["exponential", 1.5],
            ["zoom"],
            9,
            1.4,
            13,
            4.4,
            17,
            11,
          ],
        },
      },
      {
        id: "offline-road-major",
        type: "line",
        source: "shiraz-roads",
        minzoom: 9,
        filter: ["<=", ["get", "r"], 1],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": COLORS.roadMajor,
          "line-opacity": 0.78,
          "line-width": [
            "interpolate",
            ["exponential", 1.5],
            ["zoom"],
            9,
            0.7,
            13,
            2.2,
            17,
            6.8,
          ],
        },
      },
      {
        id: "offline-road-secondary-casing",
        type: "line",
        source: "shiraz-roads",
        minzoom: 10,
        filter: ["==", ["get", "r"], 2],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": COLORS.casing,
          "line-opacity": 0.6,
          "line-width": [
            "interpolate",
            ["exponential", 1.5],
            ["zoom"],
            10,
            0.6,
            14,
            2.2,
            18,
            7,
          ],
        },
      },
      {
        id: "offline-road-secondary",
        type: "line",
        source: "shiraz-roads",
        minzoom: 10,
        filter: ["==", ["get", "r"], 2],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": COLORS.roadSecondary,
          "line-opacity": 0.68,
          "line-width": [
            "interpolate",
            ["exponential", 1.5],
            ["zoom"],
            10,
            0.3,
            14,
            1.15,
            18,
            4.2,
          ],
        },
      },
      {
        id: "offline-road-tertiary",
        type: "line",
        source: "shiraz-roads",
        minzoom: 11,
        filter: ["==", ["get", "r"], 3],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": COLORS.roadTertiary,
          "line-opacity": 0.68,
          "line-width": [
            "interpolate",
            ["exponential", 1.5],
            ["zoom"],
            11,
            0.3,
            14,
            1,
            18,
            3.6,
          ],
        },
      },
      {
        id: "offline-road-minor",
        type: "line",
        source: "shiraz-roads",
        minzoom: 12.8,
        filter: ["==", ["get", "r"], 4],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": COLORS.roadMinor,
          "line-opacity": 0.24,
          "line-width": [
            "interpolate",
            ["exponential", 1.5],
            ["zoom"],
            12.8,
            0.25,
            15,
            0.9,
            18,
            3.2,
          ],
        },
      },
      {
        id: "offline-road-labels",
        type: "symbol",
        source: "shiraz-roads",
        minzoom: 14.5,
        filter: ["has", "n"],
        layout: {
          "symbol-placement": "line",
          "text-field": ["get", "n"],
          "text-font": OFFLINE_FONT,
          "text-size": [
            "interpolate",
            ["linear"],
            ["zoom"],
            14.5,
            9,
            18,
            12,
          ],
          "symbol-spacing": 400,
          "text-max-angle": 30,
        },
        paint: {
          "text-color": "rgba(246, 243, 234, 0.6)",
          "text-halo-color": COLORS.halo,
          "text-halo-width": 1.2,
        },
      },
      {
        id: "offline-label-major",
        type: "symbol",
        source: "shiraz-labels",
        filter: ["<=", ["get", "k"], 1],
        layout: {
          "text-field": ["get", "n"],
          "text-font": OFFLINE_FONT,
          "text-size": [
            "interpolate",
            ["linear"],
            ["zoom"],
            9,
            11,
            12,
            15,
            16,
            19,
          ],
          "text-max-width": 8,
          "text-padding": 4,
        },
        paint: {
          "text-color": COLORS.label,
          "text-halo-color": COLORS.halo,
          "text-halo-width": 1.6,
        },
      },
      {
        id: "offline-label-minor",
        type: "symbol",
        source: "shiraz-labels",
        minzoom: 11,
        filter: [">=", ["get", "k"], 2],
        layout: {
          "text-field": ["get", "n"],
          "text-font": OFFLINE_FONT,
          "text-size": [
            "interpolate",
            ["linear"],
            ["zoom"],
            11,
            10,
            14,
            12.5,
            17,
            14.5,
          ],
          "text-max-width": 8,
        },
        paint: {
          "text-color": "rgba(220, 196, 110, 0.78)",
          "text-halo-color": COLORS.halo,
          "text-halo-width": 1.2,
        },
      },
    ],
  };
}

let offlineDataPromise: Promise<OfflineMapData> | null = null;

/** Loads and caches the bundled Shiraz map snapshot on demand. */
export function loadOfflineMapData(): Promise<OfflineMapData> {
  if (!offlineDataPromise) {
    offlineDataPromise = fetch("/map/shiraz-offline.json")
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Offline map request failed (${response.status})`);
        }
        return response.json() as Promise<OfflineMapData>;
      })
      .catch((error) => {
        offlineDataPromise = null;
        throw error;
      });
  }
  return offlineDataPromise;
}
