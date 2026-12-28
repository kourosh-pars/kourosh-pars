import { adminBackendMode, requireAdminPage } from "@/lib/admin/auth";
import { listBillboardsForAdmin } from "@/lib/data/server";
import { BillboardsTable } from "@/components/admin/BillboardsTable";

export const dynamic = "force-dynamic";

export const metadata = { title: "مدیریت تابلوها | کوروش پارس" };

export default async function AdminBillboardsPage() {
  const session = await requireAdminPage();
  const mode = await adminBackendMode(session);
  const { billboards, source } = await listBillboardsForAdmin(mode);

  return (
    <div className="admin-page">
      <header className="admin-page__head">
        <div>
          <p className="admin-eyebrow">فهرست تابلوها</p>
          <h1 className="admin-page__title">مدیریت تابلوها</h1>
          <p className="admin-page__lead">
            وضعیت هر تابلو را سریع تغییر دهید، تصاویر را بررسی کنید یا برای
            ویرایش کامل به ویرایشگر نقشه بروید.
          </p>
        </div>
        <div className="admin-page__actions">
          <span className="admin-badge admin-badge--ok">
            {source === "supabase" ? "Supabase" : "حافظه محلی"}
          </span>
        </div>
      </header>

      <BillboardsTable initialBillboards={billboards} />
    </div>
  );
}
