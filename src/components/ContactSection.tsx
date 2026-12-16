"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { BrandPattern } from "@/components/BrandPattern";
import { IconClock, IconMail, IconPhone, IconPin } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import { SITE } from "@/lib/site";

type SelectedBillboard = { code: string; title: string };
type Feedback = { type: "error" | "success"; message: string } | null;

const SERVICE_OPTIONS = [
  "اجاره تابلوهای تبلیغاتی",
  "مدیریت شبکه‌های اجتماعی",
  "طراحی و توسعه وب‌سایت",
  "مشاوره برند و کمپین",
];

const PHONE_PATTERN = /^(\+98|0098|0)?9\d{9}$|^0\d{2,3}\d{7,8}$/;

export function ContactSection() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [service, setService] = useState(SERVICE_OPTIONS[0]);
  const [message, setMessage] = useState("");
  const [billboard, setBillboard] = useState<SelectedBillboard | null>(null);
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [feedback, setFeedback] = useState<Feedback>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const onReserve = (event: Event) => {
      const detail = (event as CustomEvent<SelectedBillboard>).detail;
      if (!detail?.code) return;
      setBillboard(detail);
      setService(SERVICE_OPTIONS[0]);
      setFeedback(null);
      // Focus the name field shortly after the smooth scroll starts.
      window.setTimeout(() => {
        const input =
          formRef.current?.querySelector<HTMLInputElement>(
            'input[name="name"]',
          );
        input?.focus({ preventScroll: true });
      }, 550);
    };

    window.addEventListener("kp:reserve", onReserve);
    return () => window.removeEventListener("kp:reserve", onReserve);
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (name.trim().length < 2) {
      setFeedback({
        type: "error",
        message: "لطفاً نام و نام خانوادگی را وارد کنید.",
      });
      return;
    }

    const normalizedPhone = phone
      .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
      .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
      .replace(/[^\d+]/g, "");

    if (!PHONE_PATTERN.test(normalizedPhone)) {
      setFeedback({
        type: "error",
        message: "شماره تماس معتبر نیست؛ برای نمونه: ۰۹۱۲۰۰۰۰۰۰۰",
      });
      return;
    }

    setStatus("loading");
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: normalizedPhone,
          company: company.trim(),
          service,
          billboardCode: billboard?.code ?? "",
          message: message.trim(),
        }),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !result.ok) {
        setFeedback({
          type: "error",
          message:
            result.error ?? "ثبت درخواست انجام نشد. لطفاً دوباره تلاش کنید.",
        });
        return;
      }

      setFeedback({
        type: "success",
        message:
          "درخواست شما با موفقیت ثبت شد. به‌زودی برای گفت‌وگو با شما تماس می‌گیریم.",
      });
      setName("");
      setPhone("");
      setCompany("");
      setMessage("");
      setBillboard(null);
    } catch {
      setFeedback({
        type: "error",
        message:
          "ارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.",
      });
    } finally {
      setStatus("idle");
    }
  };

  return (
    <section
      id="contact"
      className="section section--navy contact"
      aria-labelledby="contact-title"
    >
      <BrandPattern
        className="contact__pattern"
        uid="contact-pattern"
        opacity={0.12}
      />
      <div className="container">
        <div className="contact__grid">
          <Reveal>
            <span className="eyebrow">Start a Conversation</span>
            <h2
              id="contact-title"
              className="contact__title"
              style={{ marginTop: 18 }}
            >
              برای دیده‌شدن،
              <br />
              <em>یک قدم</em> کافی‌ست.
            </h2>
            <p className="contact__lead">
              فرم را پر کنید؛ درباره بهترین ترکیب تابلو، محتوا و وب‌سایت برای
              برندتان با شما گفت‌وگو می‌کنیم و مسیر پیشنهادی را شفاف توضیح
              می‌دهیم.
            </p>

            <div className="contact-info">
              <div className="contact-info__item">
                <span className="contact-info__icon">
                  <IconPhone />
                </span>
                <div>
                  <span className="contact-info__label">تلفن تماس</span>
                  {SITE.phone ? (
                    <a
                      className="contact-info__value"
                      href={`tel:${SITE.phone}`}
                    >
                      {SITE.phoneDisplay || SITE.phone}
                    </a>
                  ) : (
                    <>
                      <span
                        className="contact-info__value"
                        style={{ direction: "ltr", textAlign: "right" }}
                      >
                        ۰۷۱ — ۰۰۰ ۰۰ ۰۰
                      </span>
                      <span className="contact-info__note">
                        شماره نمونه — اطلاعات تماس واقعی به‌زودی جایگزین می‌شود
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="contact-info__item">
                <span className="contact-info__icon">
                  <IconMail />
                </span>
                <div>
                  <span className="contact-info__label">ایمیل</span>
                  {SITE.email ? (
                    <a
                      className="contact-info__value"
                      href={`mailto:${SITE.email}`}
                    >
                      {SITE.email}
                    </a>
                  ) : (
                    <>
                      <span
                        className="contact-info__value"
                        style={{ direction: "ltr", textAlign: "right" }}
                      >
                        hello@kouroshpars.ir
                      </span>
                      <span className="contact-info__note">
                        نشانی ایمیل نمونه
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="contact-info__item">
                <span className="contact-info__icon">
                  <IconPin />
                </span>
                <div>
                  <span className="contact-info__label">موقعیت</span>
                  <span className="contact-info__value">{SITE.address}</span>
                </div>
              </div>

              <div className="contact-info__item">
                <span className="contact-info__icon">
                  <IconClock />
                </span>
                <div>
                  <span className="contact-info__label">پاسخ‌گویی</span>
                  <span className="contact-info__value">
                    درخواست‌های فرم در اولین فرصت بررسی می‌شوند.
                  </span>
                </div>
              </div>
            </div>

            <div className="contact__socials" aria-label="شبکه‌های اجتماعی">
              {[
                { label: "اینستاگرام", href: SITE.instagram },
                { label: "تلگرام", href: SITE.telegram },
                { label: "لینکدین", href: SITE.linkedin },
              ].map((social) =>
                social.href ? (
                  <a
                    key={social.label}
                    className="social-link"
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {social.label}
                  </a>
                ) : (
                  <span
                    key={social.label}
                    className="social-link"
                    title="نشانی شبکه اجتماعی پس از راه‌اندازی ثبت می‌شود"
                  >
                    {social.label}
                    <span className="sr-only"> — به‌زودی</span>
                  </span>
                ),
              )}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="contact-form-card">
              <div className="contact-form__head">
                <h3 className="contact-form__title">فرم درخواست مشاوره</h3>
                <p className="contact-form__sub">
                  فیلدهای ستاره‌دار الزامی هستند. اطلاعات شما فقط برای پاسخ به
                  همین درخواست استفاده می‌شود.
                </p>
              </div>

              <form
                ref={formRef}
                className="form-grid"
                onSubmit={handleSubmit}
                noValidate
              >
                {billboard && (
                  <div className="form-selected">
                    <span>
                      تابلو انتخاب‌شده: <strong>{billboard.title}</strong> (
                      {billboard.code})
                    </span>
                    <button
                      type="button"
                      onClick={() => setBillboard(null)}
                      aria-label="حذف تابلو انتخاب‌شده"
                    >
                      حذف
                    </button>
                  </div>
                )}

                <div className="form-field">
                  <label htmlFor="contact-name">
                    نام و نام خانوادگی <span>*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="مثلاً سارا رضایی"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-phone">
                    شماره تماس <span>*</span>
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    placeholder="۰۹۱۲ ۰۰۰ ۰۰۰۰"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-company">نام برند یا شرکت</label>
                  <input
                    id="contact-company"
                    name="company"
                    type="text"
                    autoComplete="organization"
                    placeholder="اختیاری"
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-service">موضوع همکاری</label>
                  <select
                    id="contact-service"
                    name="service"
                    value={service}
                    onChange={(event) => setService(event.target.value)}
                  >
                    {SERVICE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field form-field--full">
                  <label htmlFor="contact-message">توضیح درخواست</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    placeholder="کمی از برند، هدف کمپین و زمان‌بندی مدنظرتان بنویسید…"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    maxLength={3000}
                  />
                  <span className="form-field__hint">حداکثر ۳۰۰۰ نویسه</span>
                </div>

                {feedback && (
                  <div
                    className={`form-feedback form-feedback--${feedback.type}`}
                    role={feedback.type === "error" ? "alert" : "status"}
                  >
                    {feedback.message}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn--gold btn--block form-submit"
                  disabled={status === "loading"}
                  aria-busy={status === "loading"}
                >
                  {status === "loading" ? "در حال ارسال…" : "ارسال درخواست"}
                  {status !== "loading" && (
                    <span className="btn__arrow" aria-hidden="true">
                      ←
                    </span>
                  )}
                </button>
              </form>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
