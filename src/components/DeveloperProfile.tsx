import Link from "next/link";
import {
  IconArrowUpRight,
  IconCode,
  IconGithub,
  IconGlobe,
} from "@/components/Icons";
import { DEVELOPER } from "@/lib/developer";
import { toPersianDigits } from "@/lib/fa";

const STACK = [
  "Next.js",
  "React",
  "TypeScript",
  "Supabase",
  "PostgreSQL",
  "Node.js",
  "REST APIs",
  "Vercel",
];

const CAPABILITIES = [
  {
    title: "وب‌اپلیکیشن‌ها",
    text: "ساخت کامل محصول با معماری تمیز، احراز هویت، دیتابیس و رابط کاربری‌ای که واقعاً از کار کردن با آن لذت می‌برید.",
  },
  {
    title: "لندینگ‌پیج‌ها",
    text: "صفحات سریع و هدفمند برای تبدیل بازدیدکننده به مشتری؛ روی هر اندازه صفحه‌ای تمیز و حرفه‌ای دیده می‌شوند.",
  },
  {
    title: "داشبورد و پنل مدیریت",
    text: "داده‌های پیچیده را ساده می‌کنم: جدول‌های شفاف، فیلترهای منطقی و نماهای بلادرنگ که همیشه روان می‌مانند.",
  },
  {
    title: "بک‌اند و Supabase",
    text: "اسکیمای Postgres، امنیت سطح ردیف (RLS)، API، استوریج و احراز هویت؛ همه از روز اول درست و کنار هم.",
  },
];

const STEPS = [
  {
    num: "۰۱",
    title: "هدف را بگو",
    text: "ایده، مخاطب و تعریف موفقیت را به اشتراک بگذار. نیازی به بریف چهل‌صفحه‌ای نیست.",
  },
  {
    num: "۰۲",
    title: "طراحی و ساخت",
    text: "به‌روزرسانی منظم، پیش‌نمایش قابل استفاده و شفافیت کامل درباره قدم بعدی.",
  },
  {
    num: "۰۳",
    title: "تحویل و بهبود",
    text: "تمیز لانچ می‌کنیم، معیارهای مهم را می‌سنجیم و بهترش می‌کنیم. محصولت آماده رشد آنلاین می‌شود.",
  },
];

export function DeveloperProfile() {
  return (
    <main id="main" className="dev-main">
      <section className="dev-hero" aria-labelledby="dev-title">
        <div className="dev-hero__glow" aria-hidden="true" />
        <div className="dev-container dev-hero__grid">
          <div className="dev-hero__copy">
            <span className="dev-status">
              <span className="dev-status__dot" aria-hidden="true" />
              آماده پروژه‌های جدید
            </span>

            <p className="dev-hero__kicker">
              توسعه‌دهنده فول‌استک · Next.js · Supabase
            </p>

            <h1 id="dev-title" className="dev-hero__title">
              محصولات <em>سریع و دقیق</em> برای وب می‌سازم.
            </h1>

            <p className="dev-hero__lead">
              سلام، من <strong>{DEVELOPER.name}</strong> هستم؛ توسعه‌دهنده‌ای که
              ایده‌ها را به تجربه‌های وب سریع، خوش‌ساخت و حرفه‌ای تبدیل می‌کند.
              رابط‌های تمیز، بک‌اندهای محکم و کدی که نگهداری‌اش لذت‌بخش است.
            </p>

            <div className="dev-hero__actions">
              <a
                className="dev-btn dev-btn--gold"
                href={DEVELOPER.website}
                target="_blank"
                rel="noopener noreferrer"
              >
                شروع یک پروژه
                <IconArrowUpRight size={16} />
              </a>
              <a
                className="dev-btn dev-btn--ghost"
                href={DEVELOPER.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IconGithub size={16} />
                دیدن گیت‌هاب من
              </a>
            </div>

            <p className="dev-hero__aside">
              دوست داری اول دور و بر را ببینی؟{" "}
              <Link href="/wp-admin">منطقه‌ی «نه-وردپرس»</Link> جای خوبی برای
              شروع است.
            </p>
          </div>

          <div
            className="dev-terminal"
            aria-label={`پروفایل ترمینال ${DEVELOPER.name}`}
          >
            <div className="dev-terminal__bar">
              <span className="dev-terminal__dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span className="dev-terminal__path">
                ashkan@epic2077: ~/portfolio
              </span>
            </div>
            <div className="dev-terminal__body">
              <div className="dev-term-line">
                <span className="dev-term-prompt">$</span>
                <span className="dev-term-cmd">whoami</span>
              </div>
              <div className="dev-term-out dev-term-accent">
                {DEVELOPER.name}
              </div>

              <div className="dev-term-line">
                <span className="dev-term-prompt">$</span>
                <span className="dev-term-cmd">cat role.txt</span>
              </div>
              <div className="dev-term-out">
                توسعه‌دهنده فول‌استک — وب‌اپ، رابط کاربری و بک‌اند
              </div>

              <div className="dev-term-line">
                <span className="dev-term-prompt">$</span>
                <span className="dev-term-cmd">stack --list</span>
              </div>
              <div className="dev-term-out">
                Next.js · React · TypeScript · Supabase
              </div>

              <div className="dev-term-line">
                <span className="dev-term-prompt">$</span>
                <span className="dev-term-cmd">status</span>
              </div>
              <div className="dev-term-out dev-term-good">
                ● آماده همکاری در پروژه‌های فریلنس
              </div>

              <div className="dev-term-line">
                <span className="dev-term-prompt">$</span>
                <span className="dev-term-cmd">open contact</span>
              </div>
              <div className="dev-term-out">
                <span className="dev-term-key">وب‌سایت:</span>{" "}
                <span dir="ltr">{DEVELOPER.websiteLabel}</span>
              </div>
              <div className="dev-term-out">
                <span className="dev-term-key">گیت‌هاب:</span>{" "}
                <span dir="ltr">{DEVELOPER.githubLabel}</span>
              </div>

              <div className="dev-term-line">
                <span className="dev-term-prompt">$</span>
                <span className="dev-term-cursor" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="dev-stack-strip" aria-label="استک اصلی">
        <div className="dev-container dev-stack-strip__inner">
          <span className="dev-stack-strip__label">استک اصلی</span>
          <ul className="dev-chips">
            {STACK.map((item) => (
              <li key={item} className="dev-chip">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="dev-section" aria-labelledby="dev-capabilities">
        <div className="dev-container">
          <header className="dev-section__head">
            <span className="dev-eyebrow">برای تو چه می‌سازم؟</span>
            <h2 id="dev-capabilities" className="dev-h2">
              از ایده تا <em>لانچ</em> — بدون دردسر.
            </h2>
            <p className="dev-sub">
              چه یک محصول کاملاً جدید بخواهی، چه یک لندینگ‌پیج بهتر یا بک‌اندی
              که زیر فشار کم نیاورد؛ کل مسیر را از اولین طرح تا اجرا روی سرور
              خودم پیش می‌برم.
            </p>
          </header>

          <div className="dev-cards">
            {CAPABILITIES.map((item, index) => (
              <article key={item.title} className="dev-card">
                <span className="dev-card__num">
                  {toPersianDigits(String(index + 1).padStart(2, "0"))}
                </span>
                <h3 className="dev-card__title">{item.title}</h3>
                <p className="dev-card__text">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        className="dev-section dev-section--alt"
        aria-labelledby="dev-process"
      >
        <div className="dev-container">
          <header className="dev-section__head">
            <span className="dev-eyebrow">مسیر همکاری</span>
            <h2 id="dev-process" className="dev-h2">
              فرایند ساده، نتیجه‌ی <em>جدی</em>.
            </h2>
          </header>

          <ol className="dev-steps">
            {STEPS.map((step) => (
              <li key={step.num} className="dev-step">
                <span className="dev-step__num">{step.num}</span>
                <h3 className="dev-step__title">{step.title}</h3>
                <p className="dev-step__text">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="dev-section" aria-labelledby="dev-contact">
        <div className="dev-container">
          <div className="dev-cta">
            <span className="dev-eyebrow">پروژه‌ی بعدی؟</span>
            <h2 id="dev-contact" className="dev-cta__title">
              بیا ایده‌ات را به چیزی تبدیل کنیم که مردم{" "}
              <em>واقعاً استفاده می‌کنند.</em>
            </h2>
            <p className="dev-cta__text">
              الان برای پروژه‌های فریلنس و همکاری‌های جدید وقت دارم. بگو چه چیزی
              می‌سازی — من می‌گویم چطور می‌توانم کمک کنم.
            </p>

            <div className="dev-links">
              <a
                className="dev-link-card"
                href={DEVELOPER.website}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="dev-link-card__icon">
                  <IconGlobe size={20} />
                </span>
                <span className="dev-link-card__body">
                  <span className="dev-link-card__label">
                    نمونه‌کار و راه ارتباطی
                  </span>
                  <span className="dev-link-card__value">
                    {DEVELOPER.websiteLabel}
                  </span>
                </span>
                <IconArrowUpRight className="dev-link-card__arrow" size={16} />
              </a>

              <a
                className="dev-link-card"
                href={DEVELOPER.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="dev-link-card__icon">
                  <IconGithub size={20} />
                </span>
                <span className="dev-link-card__body">
                  <span className="dev-link-card__label">
                    کد و متن‌باز
                  </span>
                  <span className="dev-link-card__value">
                    {DEVELOPER.githubLabel}
                  </span>
                </span>
                <IconArrowUpRight className="dev-link-card__arrow" size={16} />
              </a>
            </div>

            <div className="dev-cta__actions">
              <a
                className="dev-btn dev-btn--gold"
                href={DEVELOPER.website}
                target="_blank"
                rel="noopener noreferrer"
              >
                درباره پروژه‌ات صحبت کنیم
                <IconArrowUpRight size={16} />
              </a>
              <a
                className="dev-btn dev-btn--ghost"
                href={DEVELOPER.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IconCode size={16} />
                ببین چطور می‌سازم
              </a>
            </div>

            <p className="dev-cta__foot">
              ساخته‌شده با Next.js و Supabase · طراحی و توسعه توسط{" "}
              {DEVELOPER.name}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
