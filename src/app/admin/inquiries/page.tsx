import { adminBackendMode, requireAdminPage } from "@/lib/admin/auth";
import { listInquiriesForAdmin } from "@/lib/data/server";
import { InquiriesPanel } from "@/components/admin/InquiriesPanel";

export const dynamic = "force-dynamic";

export const metadata = { title: "درخواست‌ها | کوروش پارس" };

export default async function AdminInquiriesPage() {
  const session = await requireAdminPage();
  const mode = await adminBackendMode(session);
  const inquiries = await listInquiriesForAdmin(mode);

  return (
    <div className="admin-page">
      <header className="admin-page__head">
        <div>
          <p className="admin-eyebrow">پیام‌های مشتریان</p>
          <h1 className="admin-page__title">درخواست‌ها</h1>
          <p className="admin-page__lead">
            درخواست‌های رزرو تابلو و استعلام ثبت‌شده از سایت را مشاهده و مدیریت
            کنید.
          </p>
        </div>
      </header>
      <InquiriesPanel initialInquiries={inquiries} />
    </div>
  );
}
