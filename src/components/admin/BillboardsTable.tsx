"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BillboardGalleryArt } from "@/components/art/BillboardGalleryArt";
import { STATUS_LABEL, STATUS_ORDER } from "@/lib/map";
import { toPersianDigits } from "@/lib/fa";
import type { Billboard, BillboardStatus } from "@/lib/types";

type Toast = { type: "success" | "error"; message: string } | null;

export function BillboardsTable({
  initialBillboards,
}: {
  initialBillboards: Billboard[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialBillboards);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BillboardStatus>(
    "all",
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    window.setTimeout(() => setToast(null), 4000);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => {
        if (statusFilter !== "all" && item.status !== statusFilter) return false;
        if (!q) return true;
        return (
          item.code.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.locationName.toLowerCase().includes(q) ||
          item.address.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        a.sortOrder !== b.sortOrder
          ? a.sortOrder - b.sortOrder
          : a.code.localeCompare(b.code),
      );
  }, [items, query, statusFilter]);

  const updateStatus = async (id: string, status: BillboardStatus) => {
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/billboards/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (response.status === 401) {
        window.location.replace("/admin/login");
        return;
      }
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        billboard?: Billboard;
      };
      if (!response.ok || !data.billboard) {
        showToast("error", data.error || "تغییر وضعیت انجام نشد.");
        return;
      }
      setItems((current) =>
        current.map((item) =>
          item.id === id ? (data.billboard as Billboard) : item,
        ),
      );
      showToast(
        "success",
        `وضعیت ${data.billboard.code} به «${STATUS_LABEL[status]}» تغییر کرد.`,
      );
      router.refresh();
    } catch {
      showToast("error", "خطا در ارتباط با سرور.");
    } finally {
      setBusyId(null);
    }
  };

  const deleteBillboard = async (billboard: Billboard) => {
    if (
      !window.confirm(
        `تابلوی ${billboard.code} — ${billboard.title} حذف شود؟ این عملیات قابل بازگشت نیست.`,
      )
    ) {
      return;
    }
    setBusyId(billboard.id);
    try {
      const response = await fetch(`/api/admin/billboards/${billboard.id}`, {
        method: "DELETE",
      });
      if (response.status === 401) {
        window.location.replace("/admin/login");
        return;
      }
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };
      if (!response.ok || !data.ok) {
        showToast("error", data.error || "حذف تابلو انجام نشد.");
        return;
      }
      setItems((current) => current.filter((item) => item.id !== billboard.id));
      showToast("success", `تابلو ${billboard.code} حذف شد.`);
      router.refresh();
    } catch {
      showToast("error", "خطا در ارتباط با سرور.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="admin-table-wrap">
      <div className="admin-filters">
        <input
          type="search"
          placeholder="جستجو در کد، عنوان یا موقعیت…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="جستجوی تابلو"
        />
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "all" | BillboardStatus)
          }
          aria-label="فیلتر وضعیت"
        >
          <option value="all">همه وضعیت‌ها</option>
          {STATUS_ORDER.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABEL[status]}
            </option>
          ))}
        </select>
        <span className="admin-filters__count">
          {toPersianDigits(filtered.length)} از{" "}
          {toPersianDigits(items.length)} تابلو
        </span>
      </div>

      <div className="admin-table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>تصویر</th>
              <th>کد</th>
              <th>عنوان و موقعیت</th>
              <th>وضعیت</th>
              <th>تصاویر</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((billboard) => {
              const mainImage = billboard.images.find(
                (image) => image.kind === "main" && image.url,
              );
              const imageCount = billboard.images.filter((image) =>
                Boolean(image.url),
              ).length;
              const busy = busyId === billboard.id;
              return (
                <tr key={billboard.id}>
                  <td>
                    <div className="admin-thumb">
                      {mainImage?.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={mainImage.url} alt={mainImage.alt} />
                      ) : (
                        <BillboardGalleryArt
                          uid={`list-${billboard.id}`}
                          code={billboard.code}
                          title={billboard.title}
                          variant={billboard.artVariant}
                          kind="main"
                        />
                      )}
                    </div>
                  </td>
                  <td>
                    <span className="admin-code" dir="ltr">
                      {billboard.code}
                    </span>
                    {billboard.featured && (
                      <span className="admin-badge admin-badge--gold">ویژه</span>
                    )}
                  </td>
                  <td>
                    <strong className="admin-table__title">
                      {billboard.title}
                    </strong>
                    <span className="admin-table__sub">
                      {billboard.locationName}
                    </span>
                  </td>
                  <td>
                    <select
                      className={`admin-status-select admin-status-select--${billboard.status}`}
                      value={billboard.status}
                      disabled={busy}
                      aria-label={`وضعیت ${billboard.code}`}
                      onChange={(e) =>
                        updateStatus(
                          billboard.id,
                          e.target.value as BillboardStatus,
                        )
                      }
                    >
                      {STATUS_ORDER.map((status) => (
                        <option key={status} value={status}>
                          {STATUS_LABEL[status]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <span className="admin-count">
                      {toPersianDigits(imageCount)} / ۴
                    </span>
                  </td>
                  <td>
                    <div className="admin-row-actions">
                      <Link
                        href={`/admin/map?select=${billboard.id}`}
                        className="admin-btn admin-btn--ghost admin-btn--sm"
                      >
                        ویرایش در نقشه
                      </Link>
                      <button
                        type="button"
                        className="admin-btn admin-btn--danger admin-btn--sm"
                        onClick={() => deleteBillboard(billboard)}
                        disabled={busy}
                      >
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="admin-table__empty">
                  تابلویی با این مشخصات یافت نشد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {toast && (
        <div
          className={`admin-toast admin-toast--${toast.type}`}
          role="status"
          aria-live="polite"
        >
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="بستن">
            ×
          </button>
        </div>
      )}
    </div>
  );
}
