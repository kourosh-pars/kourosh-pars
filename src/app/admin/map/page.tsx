import { adminBackendMode, requireAdminPage } from "@/lib/admin/auth";
import { listBillboardsForAdmin } from "@/lib/data/server";
import { MapEditor } from "@/components/admin/MapEditor";

export const dynamic = "force-dynamic";

export const metadata = { title: "ویرایش نقشه تابلوها | کوروش پارس" };

type PageProps = {
  searchParams: Promise<{ select?: string | string[] }>;
};

export default async function AdminMapEditorPage({ searchParams }: PageProps) {
  const session = await requireAdminPage();
  const mode = await adminBackendMode(session);
  const { billboards } = await listBillboardsForAdmin(mode);
  const params = await searchParams;
  const selected =
    typeof params.select === "string" ? params.select : null;

  return (
    <div className="admin-page">
      <header className="admin-page__head">
        <div>
          <p className="admin-eyebrow">نقشه تعاملی</p>
          <h1 className="admin-page__title">ویرایش نقشه تابلوها</h1>
          <p className="admin-page__lead">
            نشانگرها را روی نقشه جابه‌جا کنید، تابلو اضافه یا حذف کنید، مشخصات
            و وضعیت را تغییر دهید و عکس‌های واقعی هر نما را مدیریت کنید.
          </p>
        </div>
      </header>

      <MapEditor
        initialBillboards={billboards}
        backendMode={mode}
        initialSelectedId={selected}
      />
    </div>
  );
}
