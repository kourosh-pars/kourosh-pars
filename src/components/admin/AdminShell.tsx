"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BrandEmblem } from "@/components/BrandEmblem";
import type { AdminSession } from "@/lib/types";

const NAV: Array<{ href: string; label: string; icon: string }> = [
  { href: "/admin", label: "داشبورد", icon: "◈" },
  { href: "/admin/map", label: "ویرایش نقشه", icon: "◉" },
  { href: "/admin/billboards", label: "تابلوها", icon: "▤" },
  { href: "/admin/inquiries", label: "درخواست‌ها", icon: "✉" },
];

export function AdminShell({
  session,
  children,
}: {
  session: AdminSession;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-sidebar__brand">
          <BrandEmblem className="admin-sidebar__emblem" tone="light" />
          <span>
            <strong>کوروش پارس</strong>
            <small>پنل مدیریت</small>
          </span>
        </Link>

        <nav className="admin-nav" aria-label="منوی پنل مدیریت">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`admin-nav__item ${isActive(item.href) ? "is-active" : ""}`}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar__foot">
          <div className="admin-sidebar__user">
            <span className="admin-sidebar__email" dir="ltr">
              {session.email}
            </span>
            <span
              className={`admin-badge ${
                session.mode === "local" ? "admin-badge--warn" : "admin-badge--ok"
              }`}
            >
              {session.mode === "local" ? "حالت محلی (دمو)" : "Supabase"}
            </span>
          </div>
          <Link href="/" className="admin-btn admin-btn--ghost admin-btn--sm admin-btn--block">
            مشاهده سایت
          </Link>
          <button
            type="button"
            className="admin-btn admin-btn--danger admin-btn--sm admin-btn--block"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? "در حال خروج…" : "خروج از حساب"}
          </button>
        </div>
      </aside>

      <div className="admin-content">
        <div className="admin-content__inner">{children}</div>
      </div>
    </div>
  );
}
