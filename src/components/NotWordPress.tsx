"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { IconArrowUpRight, IconGithub, IconGlobe } from "@/components/Icons";
import { DEVELOPER } from "@/lib/developer";

export type WordPressVariant = "wp-login" | "wp-admin" | "wp-config";

type Props = {
  variant: WordPressVariant;
};

const COPY: Record<WordPressVariant, { heading: string; lead: string }> = {
  "wp-login": {
    heading: "دستت درد نکنه — اینجا وردپرس نیست!",
    lead: "به /wp-login رسیده‌ای؛ جایی که معمولاً کادر آبی ورود وردپرس منتظرت بود. اما یک غافلگیری: این وب‌سایت با Next.js و Supabase ساخته شده و اینجا چیزی برای ورود وجود ندارد.",
  },
  "wp-admin": {
    heading: "این داشبورد با Next.js کار می‌کند، نه وردپرس.",
    lead: "به /wp-admin رسیدی. کارآگاهی‌ات تحسین‌برانگیز است! اما اینجا خبری از پنل وردپرس نیست — فقط یک اپلیکیشن سریع Next.js با بک‌اند Supabase.",
  },
  "wp-config": {
    heading: "خبری از wp-config.php نیست.",
    lead: "معمولاً این فایل رازهای دیتابیس و کلیدهای امنیتی را نگه می‌دارد. اینجا فقط یک یادآوری دوستانه است که این سایت با Next.js و Supabase ساخته شده — و یک تلنگر ظریف برای سپردن پروژه‌ی بعدی به توسعه‌دهنده‌اش.",
  },
};

const LOGIN_MESSAGES = [
  "خطای ۴۰۴: وردپرسی پیدا نشد. این وب‌سایت روی Next.js و Supabase اجرا می‌شود.",
  "هنوز هم خبری از وردپرس نیست. خبر خوب اینکه توسعه‌دهنده‌ی این سایت سریع‌تر از خطاهای PHP جواب می‌دهد.",
  "یک بار دیگر؟ نه wp-config.php اینجاست و نه wp_users. اما یک توسعه‌دهنده‌ی خوب دقیقاً یک کلیک پایین‌تر است.",
];

export function NotWordPress({ variant }: Props) {
  const copy = COPY[variant];

  return (
    <main id="main" className="wp-page">
      <div className="dev-container">
        <header className="wp-intro">
          <span className="dev-eyebrow">تشخیص وردپرس · {variant}</span>
          <h1 className="wp-title">{copy.heading}</h1>
          <p className="wp-lead">{copy.lead}</p>
        </header>

        <div className="wp-grid">
          <section className="wp-window" aria-label={`صفحه‌ی ${variant}`}>
            {variant === "wp-login" && <LoginWindow />}
            {variant === "wp-admin" && <AdminWindow />}
            {variant === "wp-config" && <ConfigWindow />}
          </section>

          <DevPromoCard />
        </div>
      </div>
    </main>
  );
}

function WindowBar({ title }: { title: string }) {
  return (
    <div className="wp-window__bar">
      <span className="dev-terminal__dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className="wp-window__path">{title}</span>
    </div>
  );
}

function LoginWindow() {
  const [attempts, setAttempts] = useState(0);
  const [message, setMessage] = useState(LOGIN_MESSAGES[0]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = Math.min(attempts + 1, LOGIN_MESSAGES.length - 1);
    setAttempts(next);
    setMessage(LOGIN_MESSAGES[next]);
  };

  return (
    <>
      <WindowBar title="wp-login.php — پیدا نشد (و اصلاً هم مهم نیست)" />
      <div className="wp-window__body">
        <div className="wp-login">
          <span className="wp-login__logo" aria-hidden="true">
            JS
          </span>
          <h2 className="wp-login__title">ورود به… هیچ‌چیز</h2>
          <p className="wp-login__sub">
            این سایت جدول wp_users ندارد. فقط کد تمیز دارد.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="wp-field">
              <label htmlFor="wp-username">نام کاربری</label>
              <input
                id="wp-username"
                name="log"
                type="text"
                autoComplete="off"
                placeholder="admin"
              />
            </div>
            <div className="wp-field">
              <label htmlFor="wp-password">رمز عبور</label>
              <input
                id="wp-password"
                name="pwd"
                type="password"
                autoComplete="off"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              className="dev-btn dev-btn--gold wp-login__submit"
            >
              ورود
              <IconArrowUpRight size={16} />
            </button>
          </form>

          <div
            className={`wp-joke ${attempts > 0 ? "wp-joke--error" : ""}`}
            role="status"
            aria-live="polite"
          >
            {message}
            {attempts >= 2 && (
              <>
                {" "}
                <a
                  className="wp-joke__link"
                  href={DEVELOPER.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  با {DEVELOPER.firstName} صحبت کن ←
                </a>
              </>
            )}
          </div>

          <p className="wp-login__hint">
            رمزت را فراموش کردی؟ رمزی وجود ندارد؛ فقط یک{" "}
            <a
              href={DEVELOPER.website}
              target="_blank"
              rel="noopener noreferrer"
            >
              توسعه‌دهنده‌ی خیلی خوب
            </a>{" "}
            هست.
          </p>
        </div>
      </div>
    </>
  );
}

function AdminWindow() {
  const menu = [
    "پیشخوان",
    "نوشته‌ها",
    "رسانه",
    "برگه‌ها",
    "دیدگاه‌ها",
    "نمایش",
    "افزونه‌ها",
    "کاربران",
    "ابزارها",
    "تنظیمات",
  ];

  const health = [
    ["نصب وردپرس", "نصب نشده — و هیچ‌کس دلش را تنگ نکرده"],
    ["فریم‌ورک", "Next.js (App Router) ✓"],
    ["دیتابیس", "Supabase · PostgreSQL ✓"],
    ["امنیت ورود", "خبری از wp-login برای حمله نیست ✓"],
    ["توسعه‌دهنده", `${DEVELOPER.name} ✓`],
    ["سلامت سایت", "سریع، تمیز، آماده‌ی آینده ✓"],
  ];

  return (
    <>
      <WindowBar title="وردپرس › داشبورد (ظاهراً!)" />
      <div className="wp-admin">
        <aside className="wp-admin__side" aria-label="منوی ساختگی وردپرس">
          <span className="wp-admin__side-title">پیشخوان</span>
          <div className="wp-admin__menu">
            {menu.map((item, index) => (
              <span
                key={item}
                className={`wp-admin__item ${index === 0 ? "is-active" : ""}`}
              >
                {item}
                <span aria-hidden="true">·</span>
              </span>
            ))}
          </div>
        </aside>

        <div className="wp-admin__main">
          <h2 className="wp-admin__heading">پیشخوان</h2>
          <p className="wp-admin__note">
            خوش آمدید! متأسفانه وردپرس یادش رفت بیاید.
          </p>

          <div className="wp-health">
            {health.map(([label, value]) => (
              <div key={label} className="wp-health__row">
                <span className="wp-health__label">{label}</span>
                <span className="wp-health__value wp-health__value--good">
                  {value}
                </span>
              </div>
            ))}
          </div>

          <div className="wp-admin__callout">
            <span className="wp-admin__callout-title">
              هیچ نوشته‌ای در wp_posts نیست؟
            </span>
            <p>
              درست است — اما برای پروژه‌ی بعدی تو جای خالی زیاد است. اگر به
              سایتی مثل همین (فقط بهترش) نیاز داری، توسعه‌دهنده فقط یک کلیک
              دورتر است.
            </p>
            <a
              className="dev-btn dev-btn--gold dev-btn--sm"
              href={DEVELOPER.website}
              target="_blank"
              rel="noopener noreferrer"
            >
              بیا وب‌سایت بعدی‌ات را بسازیم
              <IconArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

function ConfigWindow() {
  return (
    <>
      <WindowBar title="wp-config.php — فایل پیدا نشد" />
      <div
        className="wp-code"
        role="figure"
        aria-label="فایل شوخ‌طبع wp-config.php"
      >
        <div className="wp-code__line">
          <span className="wp-c-comment">{"<?php"}</span>
        </div>
        <div className="wp-code__line">
          <span className="wp-c-comment">
            {"// تنظیمات وردپرس؟ نه امروز، نه این سایت."}
          </span>
        </div>
        <div className="wp-code__line">
          <span className="wp-c-fn">define</span>(
          <span className="wp-c-str">{"'DB_NAME'"}</span>,{" "}
          <span className="wp-c-str">{"'not_wordpress'"}</span> );
        </div>
        <div className="wp-code__line">
          <span className="wp-c-fn">define</span>(
          <span className="wp-c-str">{"'DB_USER'"}</span>,{" "}
          <span className="wp-c-str">{"'nice_try'"}</span> );
        </div>
        <div className="wp-code__line">
          <span className="wp-c-fn">define</span>(
          <span className="wp-c-str">{"'DB_PASSWORD'"}</span>,{" "}
          <span className="wp-c-str">{"'this_file_does_not_exist'"}</span> );
        </div>
        <div className="wp-code__line">
          <span className="wp-c-fn">define</span>(
          <span className="wp-c-str">{"'AUTH_KEY'"}</span>,{" "}
          <span className="wp-c-str">{"'nextjs-plus-supabase'"}</span> );
        </div>
        <div className="wp-code__line wp-code__line--gap" />
        <div className="wp-code__line">
          <span className="wp-c-accent">
            {"/* این سایت با Next.js + Supabase ساخته شده. */"}
          </span>
        </div>
        <div className="wp-code__line">
          <span className="wp-c-comment">
            {"// دنبال یک سازنده‌ی واقعی هستی؟"}
          </span>
        </div>
        <div className="wp-code__line">
          <span className="wp-c-comment">
            {`// توسعه‌دهنده: ${DEVELOPER.name}`}
          </span>
        </div>
        <div className="wp-code__line">
          <span className="wp-c-comment">{`// گیت‌هاب: ${DEVELOPER.github}`}</span>
        </div>
        <div className="wp-code__line">
          <span className="wp-c-comment">{`// وب‌سایت: ${DEVELOPER.website}`}</span>
        </div>
        <div className="wp-code__line">
          <span className="wp-c-key">exit</span>;
          <span className="wp-c-comment">
            {" // ...و برو یک توسعه‌دهنده‌ی خوب استخدام کن."}
          </span>
        </div>
      </div>
      <div className="wp-code__foot">
        <span>وضعیت: پیدا نشد</span>
        <span>جایگزین: Next.js + Supabase</span>
      </div>
    </>
  );
}

function DevPromoCard() {
  return (
    <aside className="wp-dev-card">
      <span className="dev-eyebrow">آدم پشت این سایت</span>

      <div className="wp-dev-card__profile">
        <span className="wp-dev-card__avatar" aria-hidden="true">
          AS
        </span>
        <div>
          <h2 className="wp-dev-card__name">{DEVELOPER.name}</h2>
          <p className="wp-dev-card__role">{DEVELOPER.role}</p>
        </div>
      </div>

      <p className="wp-dev-card__text">
        طراحی و توسعه توسط {DEVELOPER.firstName} — با Next.js و Supabase، نه
        وردپرس. اگر دنبال کسی هستی که وب‌سایت، اپلیکیشن یا داشبورد بعدی‌ات را
        بسازد، همین‌جا جای درستی هستی.
      </p>

      <div className="wp-dev-card__links">
        <a
          className="dev-link-card"
          href={DEVELOPER.website}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="dev-link-card__icon">
            <IconGlobe size={18} />
          </span>
          <span className="dev-link-card__body">
            <span className="dev-link-card__label">
              نمونه‌کار و راه ارتباطی
            </span>
            <span className="dev-link-card__value">
              {DEVELOPER.websiteLabel}
            </span>
          </span>
          <IconArrowUpRight className="dev-link-card__arrow" size={15} />
        </a>
        <a
          className="dev-link-card"
          href={DEVELOPER.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="dev-link-card__icon">
            <IconGithub size={18} />
          </span>
          <span className="dev-link-card__body">
            <span className="dev-link-card__label">کد و متن‌باز</span>
            <span className="dev-link-card__value">
              {DEVELOPER.githubLabel}
            </span>
          </span>
          <IconArrowUpRight className="dev-link-card__arrow" size={15} />
        </a>
      </div>

      <a
        className="dev-btn dev-btn--gold dev-btn--block"
        href={DEVELOPER.website}
        target="_blank"
        rel="noopener noreferrer"
      >
        پروژه‌ات را به من بسپار
        <IconArrowUpRight size={16} />
      </a>

      <Link className="wp-dev-card__back" href="/developer">
        بیشتر درباره‌ی {DEVELOPER.firstName} ←
      </Link>
    </aside>
  );
}
