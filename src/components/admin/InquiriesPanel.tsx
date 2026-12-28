"use client";

import { useState } from "react";
import { toPersianDigits } from "@/lib/fa";
import type { InquiryRecord } from "@/lib/types";

type Toast = { type: "success" | "error"; message: string } | null;

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function InquiriesPanel({
  initialInquiries,
}: {
  initialInquiries: InquiryRecord[];
}) {
  const [items, setItems] = useState(initialInquiries);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<Toast>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    window.setTimeout(() => setToast(null), 4000);
  };

  const refresh = async () => {
    setRefreshing(true);
    try {
      const response = await fetch("/api/admin/inquiries", {
        cache: "no-store",
      });
      if (response.status === 401) {
        window.location.replace("/admin/login");
        return;
      }
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        inquiries?: InquiryRecord[];
      };
      if (!response.ok || !data.inquiries) {
        showToast("error", data.error || "به‌روزرسانی فهرست انجام نشد.");
        return;
      }
      setItems(data.inquiries);
      showToast("success", "فهرست درخواست‌ها به‌روز شد.");
    } catch {
      showToast("error", "خطا در ارتباط با سرور.");
    } finally {
      setRefreshing(false);
    }
  };

  const remove = async (inquiry: InquiryRecord) => {
    if (!window.confirm(`درخواست «${inquiry.name}» حذف شود؟`)) return;
    setBusyId(inquiry.id);
    try {
      const response = await fetch(`/api/admin/inquiries/${inquiry.id}`, {
        method: "DELETE",
      });
      if (response.status === 401) {
        window.location.replace("/admin/login");
        return;
      }
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        showToast("error", data.error || "حذف درخواست انجام نشد.");
        return;
      }
      setItems((current) => current.filter((item) => item.id !== inquiry.id));
      showToast("success", "درخواست حذف شد.");
    } catch {
      showToast("error", "خطا در ارتباط با سرور.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="admin-table-wrap">
      <div className="admin-filters">
        <span className="admin-filters__count">
          {toPersianDigits(items.length)} درخواست ثبت‌شده
        </span>
        <button
          type="button"
          className="admin-btn admin-btn--ghost admin-btn--sm"
          onClick={refresh}
          disabled={refreshing}
        >
          {refreshing ? "در حال به‌روزرسانی…" : "به‌روزرسانی فهرست"}
        </button>
      </div>

      {items.length === 0 ? (
        <div className="admin-empty">
          <strong>هنوز درخواستی ثبت نشده است</strong>
          <p>
            درخواست‌های ثبت‌شده از فرم تماس و دکمه رزرو تابلو در سایت، در این
            بخش نمایش داده می‌شوند.
          </p>
        </div>
      ) : (
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>نام و تماس</th>
                <th>شرکت / خدمت</th>
                <th>تابلوی موردنظر</th>
                <th>پیام</th>
                <th>تاریخ</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {items.map((inquiry) => (
                <tr key={inquiry.id}>
                  <td>
                    <strong className="admin-table__title">
                      {inquiry.name}
                    </strong>
                    <span className="admin-table__sub" dir="ltr">
                      {inquiry.phone}
                    </span>
                  </td>
                  <td>
                    <span>{inquiry.company || "—"}</span>
                    {inquiry.service && (
                      <span className="admin-table__sub">{inquiry.service}</span>
                    )}
                  </td>
                  <td>
                    {inquiry.billboardCode ? (
                      <span className="admin-code" dir="ltr">
                        {inquiry.billboardCode}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    <span className="admin-message">
                      {inquiry.message || "—"}
                    </span>
                  </td>
                  <td>
                    <span className="admin-date">
                      {formatDate(inquiry.createdAt)}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger admin-btn--sm"
                      onClick={() => remove(inquiry)}
                      disabled={busyId === inquiry.id}
                    >
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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
