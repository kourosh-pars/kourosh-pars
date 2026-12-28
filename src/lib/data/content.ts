import "server-only";

import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getBillboardsPublic } from "@/lib/data/server";
import { isSupabaseReachable } from "@/lib/backend";
import { SAMPLE_PORTFOLIO } from "@/lib/data/sample";
import type {
  Billboard,
  DataResult,
  PortfolioItem,
} from "@/lib/types";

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
  const { billboards, source } = await getBillboardsPublic();
  return { data: billboards, source };
}

export async function getPortfolio(): Promise<DataResult<PortfolioItem[]>> {
  const supabase = (await isSupabaseReachable())
    ? getSupabaseServerClient()
    : null;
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
