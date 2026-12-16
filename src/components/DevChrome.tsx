import Link from "next/link";
import type { ReactNode } from "react";
import { BrandEmblem } from "@/components/BrandEmblem";
import { IconGithub } from "@/components/Icons";
import { DEVELOPER } from "@/lib/developer";
import { toPersianDigits } from "@/lib/fa";

/** Shared header + footer for the developer and playful WordPress routes. */
export function DevChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="dev-header">
        <div className="dev-container dev-header__inner">
          <Link
            href="/"
            className="dev-brand"
            aria-label="کوروش پارس — بازگشت به سایت اصلی"
          >
            <BrandEmblem
              className="dev-brand__logo"
              tone="light"
              title="کوروش پارس"
            />
            <span className="dev-brand__text">
              <span className="dev-brand__name">کوروش پارس</span>
              <span className="dev-brand__sub">فضای توسعه‌دهنده</span>
            </span>
          </Link>

          <nav className="dev-nav" aria-label="ناوبری توسعه‌دهنده">
            <Link href="/developer" className="dev-nav__link">
              درباره من
            </Link>
            <Link href="/wp-admin" className="dev-nav__link">
              چرا وردپرس نه؟
            </Link>
            <Link href="/" className="dev-nav__link">
              سایت اصلی
            </Link>
          </nav>

          <div className="dev-header__actions">
            <a
              className="dev-icon-link"
              href={DEVELOPER.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${DEVELOPER.name} در گیت‌هاب`}
            >
              <IconGithub size={18} />
            </a>
            <a
              className="dev-btn dev-btn--gold dev-btn--sm"
              href={DEVELOPER.website}
              target="_blank"
              rel="noopener noreferrer"
            >
              شروع همکاری
            </a>
          </div>
        </div>
      </header>

      {children}

      <footer className="dev-footer">
        <div className="dev-container dev-footer__inner">
          <span>
            © {toPersianDigits(new Date().getFullYear())} {DEVELOPER.name} ·
            ساخته‌شده با Next.js و Supabase
          </span>
          <span className="dev-footer__links">
            <a
              href={DEVELOPER.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              گیت‌هاب
            </a>
            <a
              href={DEVELOPER.website}
              target="_blank"
              rel="noopener noreferrer"
            >
              وب‌سایت
            </a>
          </span>
        </div>
      </footer>
    </>
  );
}
