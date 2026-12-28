import type {
  Billboard,
  BillboardFields,
  BillboardImage,
  BillboardImageKind,
  BillboardStatus,
  InquiryRecord,
} from "@/lib/types";

export const BILLBOARD_SELECT =
  "id, code, title, location_name, address, lat, lng, map_x, map_y, status, width_m, height_m, type, period, price_label, traffic_label, description, is_sample, featured, sort_order, art_variant";

export type BillboardRow = {
  id: string;
  code: string;
  title: string;
  location_name: string;
  address: string;
  lat: number;
  lng: number;
  map_x: number;
  map_y: number;
  status: BillboardStatus;
  width_m: number;
  height_m: number;
  type: string;
  period: string;
  price_label: string;
  traffic_label: string;
  description: string;
  is_sample: boolean;
  featured: boolean;
  sort_order: number;
  art_variant: number;
};

export type ImageRow = {
  id: string;
  billboard_id: string;
  kind: BillboardImageKind;
  url: string | null;
  alt: string;
  sort_order: number;
};

export type InquiryRow = {
  id: string;
  name: string;
  phone: string;
  company: string | null;
  service: string | null;
  billboard_code: string | null;
  message: string | null;
  created_at: string;
};

export function rowToImage(row: ImageRow): BillboardImage {
  return {
    id: row.id,
    billboardId: row.billboard_id,
    kind: row.kind,
    url: row.url,
    alt: row.alt,
    sortOrder: row.sort_order,
  };
}

export function rowToBillboard(
  row: BillboardRow,
  images: BillboardImage[],
): Billboard {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    locationName: row.location_name,
    address: row.address,
    lat: Number(row.lat),
    lng: Number(row.lng),
    mapX: Number(row.map_x),
    mapY: Number(row.map_y),
    status: row.status,
    widthM: Number(row.width_m),
    heightM: Number(row.height_m),
    type: row.type,
    period: row.period,
    priceLabel: row.price_label,
    trafficLabel: row.traffic_label,
    description: row.description,
    isSample: row.is_sample,
    featured: row.featured,
    sortOrder: row.sort_order,
    artVariant: row.art_variant,
    images,
  };
}

export function rowToInquiry(row: InquiryRow): InquiryRecord {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    company: row.company,
    service: row.service,
    billboardCode: row.billboard_code,
    message: row.message,
    createdAt: row.created_at,
  };
}

export function fieldsToRow(
  fields: Partial<BillboardFields>,
): Record<string, unknown> {
  const map: Array<[keyof BillboardFields, string]> = [
    ["code", "code"],
    ["title", "title"],
    ["locationName", "location_name"],
    ["address", "address"],
    ["lat", "lat"],
    ["lng", "lng"],
    ["mapX", "map_x"],
    ["mapY", "map_y"],
    ["status", "status"],
    ["widthM", "width_m"],
    ["heightM", "height_m"],
    ["type", "type"],
    ["period", "period"],
    ["priceLabel", "price_label"],
    ["trafficLabel", "traffic_label"],
    ["description", "description"],
    ["isSample", "is_sample"],
    ["featured", "featured"],
    ["sortOrder", "sort_order"],
    ["artVariant", "art_variant"],
  ];
  const row: Record<string, unknown> = {};
  for (const [key, column] of map) {
    if (fields[key] !== undefined) {
      row[column] = fields[key];
    }
  }
  return row;
}
