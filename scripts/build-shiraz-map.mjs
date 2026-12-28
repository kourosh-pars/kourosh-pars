#!/usr/bin/env node
/**
 * Builds the offline Shiraz basemap used when the live OpenFreeMap tiles are
 * unavailable. Data comes from OpenStreetMap via the Overpass API and is
 * simplified/rounded so the resulting JSON stays small enough to bundle.
 *
 * Usage:
 *   node scripts/build-shiraz-map.mjs            # fetches Overpass, writes public/map/shiraz-offline.json
 *   node scripts/build-shiraz-map.mjs --from raw.json   # reuse a cached Overpass response
 *
 * Data © OpenStreetMap contributors, ODbL 1.0.
 */
import fs from "node:fs";
import path from "node:path";
import osmtogeojson from "osmtogeojson";

const BBOX = "29.45,52.35,29.82,52.72"; // south,west,north,east
const MINOR_ROAD_BBOX = { south: 29.55, west: 52.47, north: 29.7, east: 52.63 };
const LABEL_BBOX = { south: 29.52, west: 52.43, north: 29.73, east: 52.68 };

const OVERPASS_ENDPOINTS = [
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://overpass-api.de/api/interpreter",
];

const QUERY = `[out:json][timeout:90];
(
  way["highway"~"^(motorway|trunk|primary|secondary|tertiary)$"](${BBOX});
  way["highway"~"^(residential|unclassified|living_street)$"](${MINOR_ROAD_BBOX.south},${MINOR_ROAD_BBOX.west},${MINOR_ROAD_BBOX.north},${MINOR_ROAD_BBOX.east});
  way["waterway"~"^(river|stream|canal)$"](${BBOX});
  way["natural"="water"](${BBOX});
  relation["natural"="water"](${BBOX});
  way["leisure"~"^(park|garden)$"](${BBOX});
  relation["leisure"~"^(park|garden)$"](${BBOX});
  way["landuse"~"^(grass|forest|recreation_ground|cemetery)$"](${BBOX});
  relation["landuse"~"^(grass|forest|recreation_ground|cemetery)$"](${BBOX});
  way["boundary"="administrative"]["admin_level"~"^(6|8)$"](${BBOX});
  relation["boundary"="administrative"]["admin_level"~"^(6|8)$"](${BBOX});
  node["place"~"^(suburb|neighbourhood|quarter)$"]["name"](${LABEL_BBOX.south},${LABEL_BBOX.west},${LABEL_BBOX.north},${LABEL_BBOX.east});
  node["place"~"^(city|town)$"](${BBOX});
);
out body geom;`;

/* ----------------------------- geometry helpers ---------------------------- */

function sqSegDist(p, a, b) {
  let x = a[0];
  let y = a[1];
  let dx = b[0] - x;
  let dy = b[1] - y;
  if (dx || dy) {
    const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) {
      x = b[0];
      y = b[1];
    } else if (t > 0) {
      x += dx * t;
      y += dy * t;
    }
  }
  dx = p[0] - x;
  dy = p[1] - y;
  return dx * dx + dy * dy;
}

function dpStep(pts, first, last, sqTol, out) {
  let maxD = sqTol;
  let idx = -1;
  for (let i = first + 1; i < last; i += 1) {
    const d = sqSegDist(pts[i], pts[first], pts[last]);
    if (d > maxD) {
      maxD = d;
      idx = i;
    }
  }
  if (idx > 0) {
    if (idx - first > 1) dpStep(pts, first, idx, sqTol, out);
    out.push(pts[idx]);
    if (last - idx > 1) dpStep(pts, idx, last, sqTol, out);
  }
}

function simplify(pts, tol) {
  if (pts.length <= 2) return pts;
  const sqTol = tol * tol;
  const out = [pts[0]];
  dpStep(pts, 0, pts.length - 1, sqTol, out);
  out.push(pts[pts.length - 1]);
  return out;
}

function roundCoord(value, digits = 4) {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}

/** Flatten [lng, lat] coordinates into [lat, lng, lat, lng, ...] rounded. */
function flatten(line, digits = 4) {
  const out = [];
  for (const [lng, lat] of line) {
    out.push(roundCoord(lat, digits), roundCoord(lng, digits));
  }
  return out;
}

function ringArea(ring) {
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    area += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  }
  return Math.abs(area / 2);
}

function simplifyLine(line, tolerance) {
  const simplified = simplify(line, tolerance);
  const flat = flatten(simplified);
  if (flat.length < 4) return null;
  // Drop consecutive duplicates that rounding may have introduced.
  const clean = [flat[0], flat[1]];
  for (let i = 2; i < flat.length; i += 2) {
    if (flat[i] !== clean[clean.length - 2] || flat[i + 1] !== clean[clean.length - 1]) {
      clean.push(flat[i], flat[i + 1]);
    }
  }
  return clean.length >= 4 ? clean : null;
}

function simplifyPolygon(rings, tolerance, minArea) {
  if (!rings.length) return null;
  if (ringArea(rings[0]) < minArea) return null;
  const result = [];
  for (let k = 0; k < rings.length; k += 1) {
    const ring = rings[k];
    if (k > 0 && ringArea(ring) < minArea * 0.5) continue;
    const closed = simplify([...ring, ring[0]], tolerance);
    let flat = flatten(closed);
    if (flat.length < 8) continue;
    // Force ring closure after rounding.
    flat[flat.length - 2] = flat[0];
    flat[flat.length - 1] = flat[1];
    // Remove duplicate points around the seam.
    const clean = [flat[0], flat[1]];
    for (let i = 2; i < flat.length; i += 2) {
      if (flat[i] !== clean[clean.length - 2] || flat[i + 1] !== clean[clean.length - 1]) {
        clean.push(flat[i], flat[i + 1]);
      }
    }
    if (clean.length < 8) continue;
    if (clean[0] !== clean[clean.length - 2] || clean[1] !== clean[clean.length - 1]) {
      clean.push(clean[0], clean[1]);
    }
    result.push(clean);
  }
  return result.length ? result : null;
}

function polygonsOf(geometry) {
  if (!geometry) return [];
  if (geometry.type === "Polygon") return [geometry.coordinates];
  if (geometry.type === "MultiPolygon") return geometry.coordinates;
  return [];
}

function linesOf(geometry) {
  if (!geometry) return [];
  if (geometry.type === "LineString") return [geometry.coordinates];
  if (geometry.type === "MultiLineString") return geometry.coordinates;
  return [];
}

function roadRank(highway) {
  if (highway === "motorway" || highway === "trunk") return 0;
  if (highway === "primary") return 1;
  if (highway === "secondary") return 2;
  if (highway === "tertiary") return 3;
  return 4;
}

function isPersianName(name) {
  return typeof name === "string" && /[\u0600-\u06FF]/.test(name);
}

/* ---------------------------------- build ---------------------------------- */

async function loadRaw() {
  const fromIndex = process.argv.indexOf("--from");
  if (fromIndex !== -1 && process.argv[fromIndex + 1]) {
    const file = process.argv[fromIndex + 1];
    console.log(`Reading cached Overpass response from ${file}`);
    return JSON.parse(fs.readFileSync(file, "utf8"));
  }
  let lastError = null;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      console.log(`Querying Overpass: ${endpoint}`);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "content-type": "application/x-www-form-urlencoded",
          "user-agent": "KouroshParsMapBuild/1.0 (offline basemap snapshot)",
        },
        body: `data=${encodeURIComponent(QUERY)}`,
        signal: AbortSignal.timeout(120000),
      });
      if (!response.ok) {
        lastError = new Error(`Overpass ${endpoint} returned ${response.status}`);
        console.warn(String(lastError));
        continue;
      }
      return await response.json();
    } catch (error) {
      lastError = error;
      console.warn(`Overpass ${endpoint} failed:`, error?.message ?? error);
    }
  }
  throw lastError ?? new Error("All Overpass endpoints failed");
}

function build(raw) {
  const geo = osmtogeojson(raw);
  const roads = [];
  const waterLines = [];
  const waterPolys = [];
  const greenPolys = [];
  const boundaries = [];
  const labels = [];

  for (const feature of geo.features) {
    const props = feature.properties ?? {};
    const geom = feature.geometry;
    if (!geom) continue;

    if (props.highway) {
      if (geom.type !== "LineString") continue;
      const rank = roadRank(props.highway);
      const tolerance =
        rank <= 1 ? 0.00007 : rank === 2 ? 0.0001 : rank === 3 ? 0.00014 : 0.00035;
      const flat = simplifyLine(geom.coordinates, tolerance);
      if (!flat) continue;
      const road = { r: rank, p: flat };
      if (rank <= 3 && props.name) road.n = String(props.name).slice(0, 80);
      roads.push(road);
      continue;
    }

    if (props.waterway) {
      for (const line of linesOf(geom)) {
        const flat = simplifyLine(line, 0.00015);
        if (flat) waterLines.push(flat);
      }
      continue;
    }

    if (props.natural === "water") {
      for (const poly of polygonsOf(geom)) {
        const simplified = simplifyPolygon(poly, 0.00012, 0.00000005);
        if (simplified) waterPolys.push(simplified);
      }
      continue;
    }

    const greenClass = props.leisure ?? props.landuse;
    if (
      props.leisure === "park" ||
      props.leisure === "garden" ||
      ["grass", "forest", "recreation_ground", "cemetery"].includes(greenClass)
    ) {
      for (const poly of polygonsOf(geom)) {
        const simplified = simplifyPolygon(poly, 0.0003, 0.0000003);
        if (simplified) greenPolys.push(simplified);
      }
      continue;
    }

    if (props.boundary === "administrative") {
      const level = Number(props.admin_level);
      if (level !== 6 && level !== 8) continue;
      if (geom.type === "Polygon" || geom.type === "MultiPolygon") {
        for (const poly of polygonsOf(geom)) {
          const simplified = simplifyPolygon(poly, 0.00015, 0.00001);
          if (!simplified) continue;
          for (const ring of simplified) {
            boundaries.push({ a: level, n: props.name ? String(props.name).slice(0, 80) : "", p: ring });
          }
        }
      }
      continue;
    }

    if (props.place && geom.type === "Point") {
      if (!isPersianName(props.name)) continue;
      const kind =
        props.place === "city" ? 0 : props.place === "town" ? 1 : props.place === "suburb" ? 2 : 3;
      labels.push({
        n: String(props.name).slice(0, 80),
        a: roundCoord(geom.coordinates[1], 5),
        o: roundCoord(geom.coordinates[0], 5),
        k: kind,
      });
    }
  }

  // De-duplicate place labels by name+position, preferring larger place kinds.
  const labelMap = new Map();
  for (const label of labels) {
    const key = `${label.n}:${label.a.toFixed(3)}:${label.o.toFixed(3)}`;
    const existing = labelMap.get(key);
    if (!existing || label.k < existing.k) labelMap.set(key, label);
  }
  const sortedLabels = [...labelMap.values()].sort((a, b) => a.k - b.k);

  return {
    meta: {
      city: "شیراز",
      source: "© OpenStreetMap contributors (ODbL)",
      generatedAt: new Date().toISOString().slice(0, 10),
    },
    roads,
    waterLines,
    waterPolys,
    greenPolys,
    boundaries,
    labels: sortedLabels,
  };
}

const raw = await loadRaw();
const data = build(raw);
const outDir = path.resolve("public/map");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "shiraz-offline.json");
const json = JSON.stringify(data);
fs.writeFileSync(outFile, json);

const countPoints = (value) => {
  if (typeof value === "number") return 1;
  if (!Array.isArray(value)) return 0;
  return value.reduce((sum, item) => sum + countPoints(item), 0);
};

console.log("Wrote", outFile);
console.log({
  roads: data.roads.length,
  waterLines: data.waterLines.length,
  waterPolys: data.waterPolys.length,
  greenPolys: data.greenPolys.length,
  boundaries: data.boundaries.length,
  labels: data.labels.length,
  points: countPoints(data),
  bytes: json.length,
});
