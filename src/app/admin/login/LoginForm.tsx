"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BrandEmblem } from "@/components/BrandEmblem";

type Feedback = { type: "error" | "success"; message: string } | null;

type Props = {
  demoHint: {
    email: string;
    password: string | null;
    customPassword: boolean;
  } | null;
};

export function LoginForm({ demoHint }: Props) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [feedback, setFeedback] = useState<Feedback>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    setStatus("loading");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        setFeedback({
          type: "error",
          message: payload.error || "ایمیل یا رمز عبور اشتباه است.",
        });
        return;
      }
      const params = new URLSearchParams(window.location.search);
      const next = params.get("next");
      router.replace(next && next.startsWith("/admin") ? next : "/admin");
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "خطا در برقراری اتصال. دوباره تلاش کنید.",
      });
    } finally {
      setStatus("idle");
    }
  };

  return (
    <main className="admin-login" dir="rtl" lang="fa">
      <div className="admin-login__card">
        <Link href="/" className="admin-login__brand" aria-label="کوروش پارس">
          <BrandEmblem
            className="admin-login__emblem"
            tone="light"
            title="کوروش پارس"
          />
          <span className="admin-login__name">کوروش پارس</span>
          <span className="admin-login__latin">KOUROSH PARS · پنل مدیریت</span>
        </Link>

        <h1 className="admin-login__title">ورود به پنل مدیریت</h1>
        <p className="admin-login__sub">
          نقشه تابلوها، تصاویر و درخواست‌ها را مدیریت کنید.
        </p>

        <form className="admin-login__form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="admin-email">ایمیل</label>
            <input
              id="admin-email"
              type="email"
              name="email"
              autoComplete="email"
              dir="ltr"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="admin-password">رمز عبور</label>
            <input
              id="admin-password"
              type="password"
              name="password"
              autoComplete="current-password"
              dir="ltr"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          {feedback && (
            <div
              className={`form-feedback form-feedback--${feedback.type}`}
              role="alert"
            >
              {feedback.message}
            </div>
          )}
          <button
            type="submit"
            className="btn btn--gold btn--block"
            disabled={status === "loading"}
          >
            {status === "loading" ? "در حال ورود…" : "ورود"}
          </button>
        </form>

        {demoHint && (
          <div className="admin-login__hint" role="note">
            <strong>حالت نمایشی (Supabase در دسترس نیست)</strong>
            <p>
              ورود با حساب مدیریت محلی فعال است. اطلاعات ورود پیش‌فرض:
            </p>
            <div className="admin-login__demo">
              <span dir="ltr">{demoHint.email}</span>
              <span dir="ltr">
                {demoHint.password ?? "مقدار ADMIN_PASSWORD در .env.local"}
              </span>
              {demoHint.password && (
                <button
                  type="button"
                  className="admin-btn admin-btn--ghost admin-btn--sm"
                  onClick={() => {
                    setEmail(demoHint.email);
                    setPassword(demoHint.password ?? "");
                    setFeedback(null);
                  }}
                >
                  پر کردن خودکار
                </button>
              )}
            </div>
            <p className="admin-login__hint-note">
              در محیط عملیاتی این اطلاعات را با متغیرهای ADMIN_EMAIL و
              ADMIN_PASSWORD تغییر دهید.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
