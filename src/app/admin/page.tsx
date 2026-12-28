import Link from "next/link";
import {
  adminBackendMode,
  requireAdminPage,
} from "@/lib/admin/auth";
import {
  listBillboardsForAdmin,
  listInquiriesForAdmin,
} from "@/lib/data/server";
import { toPersianDigits } from "@/lib/fa";

export const dynamic = "force-dynamic";

export const metadata = { title: "داشبورد مدیریت | کوروش پارس" };

export default async function AdminDashboardPage() {
  const session = await requireAdminPage();
  const mode = await adminBackendMode(session);
  const [billboardsResult, inquiries] = await Promise.all([
    listBillboardsForAdmin(mode),
    listInquiriesForAdmin(mode),
  ]);
  const billboards = billboardsResult.billboards;
  const counts = {
    total: billboards.length,
    available: billboards.filter((b) => b.status === "available").length,
    reserved: billboards.filter((b) => b.status === "reserved").length,
    soon: billboards.filter((b) => b.status === "soon").length,
    withImages: billboards.filter((b) =>
      b.images.some((image) => Boolean(image.url)),
    ).length,
    inquiries: inquiries.length,
  };

  return (
    <div className="admin-page">
      <header className="admin-page__head">
        <div>
          <p className="admin-eyebrow">نمای کلی</p>
          <h1 className="admin-page__title">داشبورد مدیریت</h1>
          <p className="admin-page__lead">
            وضعیت تابلوها، تصاویر و درخواست‌های ثبت‌شده را از این‌جا پیگیری کنید.
          </p>
        </div>
        <div className="admin-page__actions">
          <Link href="/admin/map" className="admin-btn admin-btn--gold">
            ویرایش نقشه تابلوها
          </Link>
          <Link href="/admin/billboards" className="admin-btn admin-btn--ghost">
            فهرست تابلوها
          </Link>
        </div>
      </header>

      <div className="admin-callout">
        <strong>منبع داده فعال:</strong>{" "}
        {mode === "supabase"
          ? "Supabase (کتابخانه آنلاین)"
          : "حافظه محلی فایل JSON (حالت نمایشی/توسعه)"}
        {mode === "local" && (
          <span>
            {" "}
            — تغییرات در فایل <code dir="ltr">.data/local-db.json</code> و
            پوشه <code dir="ltr">.data/uploads</code> ذخیره می‌شوند و بدون نیاز
            به Supabase روی سایت اعمال می‌گردند.
          </span>
        )}
      </div>

      <div className="admin-stats">
        <div className="admin-stat">
          <span className="admin-stat__label">کل تابلوها</span>
          <strong className="admin-stat__value">
            {toPersianDigits(counts.total)}
          </strong>
          <span className="admin-stat__hint">موقعیت‌های ثبت‌شده روی نقشه</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat__label">آماده اجاره</span>
          <strong className="admin-stat__value">
            {toPersianDigits(counts.available)}
          </strong>
          <span className="admin-stat__hint">قابل رزرو برای مشتریان</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat__label">رزرو شده</span>
          <strong className="admin-stat__value">
            {toPersianDigits(counts.reserved)}
          </strong>
          <span className="admin-stat__hint">در حال استفاده</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat__label">به‌زودی</span>
          <strong className="admin-stat__value">
            {toPersianDigits(counts.soon)}
          </strong>
          <span className="admin-stat__hint">در دست آماده‌سازی</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat__label">دارای تصویر</span>
          <strong className="admin-stat__value">
            {toPersianDigits(counts.withImages)} /{" "}
            {toPersianDigits(counts.total)}
          </strong>
          <span className="admin-stat__hint">تابلوهایی با حداقل یک عکس</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat__label">درخواست‌ها</span>
          <strong className="admin-stat__value">
            {toPersianDigits(counts.inquiries)}
          </strong>
          <span className="admin-stat__hint">پیام‌های ثبت‌شده از سایت</span>
        </div>
      </div>

      <div className="admin-quick">
        <Link href="/admin/map" className="admin-quick__card">
          <span className="admin-quick__icon" aria-hidden="true">
            ◉
          </span>
          <strong>ویرایشگر نقشه</strong>
          <span>
            جابه‌جایی نشانگرها، افزودن یا حذف تابلو، ویرایش مشخصات و آپلود عکس
          </span>
        </Link>
        <Link href="/admin/billboards" className="admin-quick__card">
          <span className="admin-quick__icon" aria-hidden="true">
            ▤
          </span>
          <strong>مدیریت تابلوها</strong>
          <span>فهرست کامل تابلوها با تغییر سریع وضعیت و دسترسی به ویرایش</span>
        </Link>
        <Link href="/admin/inquiries" className="admin-quick__card">
          <span className="admin-quick__icon" aria-hidden="true">
            ✉
          </span>
          <strong>درخواست‌های مشتریان</strong>
          <span>مشاهده درخواست‌های رزرو و استعلام ثبت‌شده از فرم سایت</span>
        </Link>
      </div>
    </div>
  );
}
