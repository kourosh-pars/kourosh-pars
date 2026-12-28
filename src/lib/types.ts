export type BillboardStatus = "available" | "reserved" | "soon";

export type BillboardImageKind = "main" | "front" | "side" | "context";

export interface BillboardImage {
  id: string;
  billboardId: string;
  kind: BillboardImageKind;
  url: string | null;
  alt: string;
  sortOrder: number;
}

export interface Billboard {
  id: string;
  code: string;
  title: string;
  locationName: string;
  address: string;
  /** Geographic coordinates (WGS84) — the source of truth for the map marker. */
  lat: number;
  lng: number;
  /** Legacy normalised map position (0-1000 x 0-700), derived from lat/lng. */
  mapX: number;
  mapY: number;
  status: BillboardStatus;
  widthM: number;
  heightM: number;
  type: string;
  period: string;
  priceLabel: string;
  trafficLabel: string;
  description: string;
  isSample: boolean;
  featured: boolean;
  sortOrder: number;
  artVariant: number;
  images: BillboardImage[];
}

/** Editable scalar fields of a billboard (images are managed separately). */
export type BillboardFields = Pick<
  Billboard,
  | "code"
  | "title"
  | "locationName"
  | "address"
  | "lat"
  | "lng"
  | "mapX"
  | "mapY"
  | "status"
  | "widthM"
  | "heightM"
  | "type"
  | "period"
  | "priceLabel"
  | "trafficLabel"
  | "description"
  | "isSample"
  | "featured"
  | "sortOrder"
  | "artVariant"
>;

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  year: string;
  description: string;
  size: "wide" | "tall" | "square";
  artVariant: number;
  isSample: boolean;
  sortOrder: number;
}

export interface InquiryPayload {
  name: string;
  phone: string;
  company?: string;
  service?: string;
  billboardCode?: string;
  message?: string;
}

export interface InquiryRecord {
  id: string;
  name: string;
  phone: string;
  company: string | null;
  service: string | null;
  billboardCode: string | null;
  message: string | null;
  createdAt: string;
}

export type DataSource = "supabase" | "local" | "sample";

export interface DataResult<T> {
  data: T;
  source: DataSource;
}

export type AdminMode = "local" | "supabase";

export interface AdminSession {
  mode: AdminMode;
  email: string;
  userId?: string;
  role?: string;
}
