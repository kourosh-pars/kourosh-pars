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
  /** Approximate coordinates for context only (sample inventory). */
  lat: number;
  lng: number;
  /** Normalised position on the stylised Shiraz map (0-1000 x 0-700). */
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

export interface DataResult<T> {
  data: T;
  source: "supabase" | "sample";
}
