"use client";

import { useMemo, useState } from "react";
import { PortfolioArtwork } from "@/components/art/PortfolioArt";
import { Reveal } from "@/components/Reveal";
import type { PortfolioItem } from "@/lib/types";

type Props = {
  items: PortfolioItem[];
};

export function PortfolioGallery({ items }: Props) {
  const categories = useMemo(
    () => ["همه", ...Array.from(new Set(items.map((item) => item.category)))],
    [items],
  );
  const [filter, setFilter] = useState("همه");

  const filtered = useMemo(
    () =>
      filter === "همه"
        ? items
        : items.filter((item) => item.category === filter),
    [items, filter],
  );

  return (
    <>
      <div
        className="portfolio-filters"
        role="group"
        aria-label="فیلتر نمونه‌کارها بر اساس دسته‌بندی"
      >
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={`filter-chip ${filter === category ? "is-active" : ""}`}
            aria-pressed={filter === category}
            onClick={() => setFilter(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="portfolio-empty">
          نمونه‌کاری در این دسته‌بندی ثبت نشده است.
        </p>
      ) : (
        <div className="portfolio-grid">
          {filtered.map((item, index) => (
            <Reveal
              as="article"
              key={item.id}
              delay={(index % 3) * 80}
              className={`portfolio-card portfolio-card--${item.size}`}
            >
              <div className="portfolio-card__frame">
                <span className="portfolio-card__tag">{item.category}</span>
                <PortfolioArtwork
                  variant={item.artVariant}
                  uid={`pf-${item.id}`}
                  size={item.size}
                />
              </div>
              <div className="portfolio-card__body">
                <div>
                  <h3 className="portfolio-card__title">{item.title}</h3>
                  <p className="portfolio-card__desc">{item.description}</p>
                  {item.isSample && (
                    <span className="sample-badge" style={{ marginTop: 10 }}>
                      پروژه نمونه
                    </span>
                  )}
                </div>
                <span className="portfolio-card__year">{item.year}</span>
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </>
  );
}
