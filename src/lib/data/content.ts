import "server-only";

import { getSupabaseServerClient } from "@/lib/supabase/server";
import { SAMPLE_BILLBOARDS, SAMPLE_PORTFOLIO } from "@/lib/data/sample";
import type {
  Billboard,
  BillboardImage,
  BillboardImageKind,
  DataResult,
  PortfolioItem,
} from "@/lib/types";

type BillboardRow = {
  id: string;
  code: string;
  title: string;
  location_name: string;
  address: string;
  lat: number;
  lng: number;
  map_x: number;
  map_y: number;
  status: Billboard["status"];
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

type ImageRow = {
  id: string;
  billboard_id: string;
  kind: BillboardImageKind;
  url: string | null;
  alt: string;
  sort_order: number;
};

type PortfolioRow = {
  id: string;
  title: string;
  category: string;
  year: string;
  description: string;
  size: PortfolioItem["size"];
  art_variant: number;
  is_sample: boolean;
  sort_order: number;
};

export async function getBillboards(): Promise<DataResult<Billboard[]>> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return { data: SAMPLE_BILLBOARDS, source: "sample" };
  }

  const [billboardsRes, imagesRes] = await Promise.all([
    supabase
      .from("billboards")
      .select(
        "id, code, title, location_name, address, lat, lng, map_x, map_y, status, width_m, height_m, type, period, price_label, traffic_label, description, is_sample, featured, sort_order, art_variant",
      )
      .order("sort_order", { ascending: true }),
    supabase
      .from("billboard_images")
      .select("id, billboard_id, kind, url, alt, sort_order")
      .order("sort_order", { ascending: true }),
  ]);

  if (billboardsRes.error || imagesRes.error || !billboardsRes.data?.length) {
    console.error(
      "Supabase billboard query failed, falling back to sample data:",
      billboardsRes.error ?? imagesRes.error,
    );
    return { data: SAMPLE_BILLBOARDS, source: "sample" };
  }

  const imagesByBillboard = new Map<string, BillboardImage[]>();
  for (const row of (imagesRes.data ?? []) as ImageRow[]) {
    const list = imagesByBillboard.get(row.billboard_id) ?? [];
    list.push({
      id: row.id,
      billboardId: row.billboard_id,
      kind: row.kind,
      url: row.url,
      alt: row.alt,
      sortOrder: row.sort_order,
    });
    imagesByBillboard.set(row.billboard_id, list);
  }

  const billboards: Billboard[] = (billboardsRes.data as BillboardRow[]).map(
    (row) => ({
      id: row.id,
      code: row.code,
      title: row.title,
      locationName: row.location_name,
      address: row.address,
      lat: row.lat,
      lng: row.lng,
      mapX: row.map_x,
      mapY: row.map_y,
      status: row.status,
      widthM: row.width_m,
      heightM: row.height_m,
      type: row.type,
      period: row.period,
      priceLabel: row.price_label,
      trafficLabel: row.traffic_label,
      description: row.description,
      isSample: row.is_sample,
      featured: row.featured,
      sortOrder: row.sort_order,
      artVariant: row.art_variant,
      images: imagesByBillboard.get(row.id) ?? [],
    }),
  );

  return { data: billboards, source: "supabase" };
}

export async function getPortfolio(): Promise<DataResult<PortfolioItem[]>> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return { data: SAMPLE_PORTFOLIO, source: "sample" };
  }

  const { data, error } = await supabase
    .from("portfolio_items")
    .select(
      "id, title, category, year, description, size, art_variant, is_sample, sort_order",
    )
    .order("sort_order", { ascending: true });

  if (error || !data?.length) {
    console.error("Supabase portfolio query failed, using sample data:", error);
    return { data: SAMPLE_PORTFOLIO, source: "sample" };
  }

  const items: PortfolioItem[] = (data as PortfolioRow[]).map((row) => ({
    id: row.id,
    title: row.title,
    category: row.category,
    year: row.year,
    description: row.description,
    size: row.size,
    artVariant: row.art_variant,
    isSample: row.is_sample,
    sortOrder: row.sort_order,
  }));

  return { data: items, source: "supabase" };
}
