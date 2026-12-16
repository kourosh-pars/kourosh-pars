import { BrandEmblem, BrandSeal } from "@/components/BrandEmblem";
import { BrandPattern } from "@/components/BrandPattern";
import { HeroBillboardScene } from "@/components/art/HeroBillboardScene";
import { Reveal } from "@/components/Reveal";
import { toPersianDigits } from "@/lib/fa";
import type { Billboard } from "@/lib/types";

type Props = {
  featured: Billboard | null;
};

export function Hero({ featured }: Props) {
  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <BrandPattern
        className="hero__pattern"
        uid="hero-pattern"
        opacity={0.4}
      />
      <div className="container">
        <div className="hero__grid">
          <div className="hero__copy">
            <Reveal className="hero__kicker">
              <span className="hero__kicker-line" aria-hidden="true" />
              <span className="hero__kicker-text">
                تبلیغات محیطی · برندینگ · شیراز
              </span>
              <span className="hero__kicker-latin">Shiraz · Iran</span>
            </Reveal>

            <Reveal delay={70}>
              <h1 id="hero-title" className="hero__title">
                شهر، صحنه‌ی
                <br />
                <span className="hero__title-accent">دیده‌شدن</span> شماست.
              </h1>
            </Reveal>

            <Reveal delay={140}>
              <p className="hero__lead">
                با کوروش پارس، برند شما در قلب شهر دیده می‌شود. از تبلیغات محیطی
                تا مدیریت شبکه‌های اجتماعی و طراحی وب‌سایت، همراه شما در ساخت
                حضوری ماندگار.
              </p>
            </Reveal>

            <Reveal delay={210} className="hero__actions">
              <a href="#services" className="btn btn--navy">
                مشاهده خدمات
                <span className="btn__arrow" aria-hidden="true">
                  ←
                </span>
              </a>
              <a href="#map" className="btn btn--outline">
                اجاره تابلوهای تبلیغاتی
              </a>
            </Reveal>

            <Reveal delay={280}>
              <ul className="hero__proof">
                <li className="hero__proof-item">
                  <span className="hero__proof-title">تمرکز بر شیراز</span>
                  <span className="hero__proof-sub">
                    شناخت محله‌ها و مسیرهای شهری
                  </span>
                </li>
                <li className="hero__proof-item">
                  <span className="hero__proof-title">تبلیغات محیطی</span>
                  <span className="hero__proof-sub">
                    تابلوها، کمپین و اجرای شهری
                  </span>
                </li>
                <li className="hero__proof-item">
                  <span className="hero__proof-title">برندینگ دیجیتال</span>
                  <span className="hero__proof-sub">
                    وب‌سایت و شبکه‌های اجتماعی
                  </span>
                </li>
              </ul>
            </Reveal>
          </div>

          <Reveal delay={160} className="hero__art">
            <span className="hero__side-label" aria-hidden="true">
              Outdoor · Digital · Brand
            </span>
            <div className="hero__frame">
              <div className="hero__scene">
                <HeroBillboardScene uid="hero-scene" />
              </div>
            </div>
            <BrandSeal className="hero__seal" uid="hero" />

            {featured && (
              <div className="hero__card">
                <BrandEmblem className="hero__card-emblem" tone="light" />
                <div>
                  <span className="hero__card-code">{featured.code}</span>
                  <span className="hero__card-title">{featured.title}</span>
                  <span className="hero__card-meta">
                    {featured.status === "available"
                      ? "آماده اجاره"
                      : featured.status === "reserved"
                        ? "رزرو شده"
                        : "به‌زودی"}{" "}
                    · {toPersianDigits(featured.widthM)} ×{" "}
                    {toPersianDigits(featured.heightM)} متر
                    {featured.isSample ? " · نمونه" : ""}
                  </span>
                </div>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
