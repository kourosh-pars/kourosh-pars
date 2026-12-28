import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();

  if (!session) {
    return (
      <div className="admin-shell" dir="rtl" lang="fa">
        {children}
      </div>
    );
  }

  return (
    <div className="admin-shell" dir="rtl" lang="fa">
      <AdminShell session={session}>{children}</AdminShell>
    </div>
  );
}
