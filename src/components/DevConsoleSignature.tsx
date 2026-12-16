"use client";

import { useEffect } from "react";
import { DEVELOPER } from "@/lib/developer";

type ConsoleWindow = Window & { __ashkanConsoleSignature?: boolean };

/**
 * Prints a styled developer signature in the browser console on every page.
 */
export function DevConsoleSignature() {
  useEffect(() => {
    const win = window as ConsoleWindow;
    if (win.__ashkanConsoleSignature) return;
    win.__ashkanConsoleSignature = true;

    const badge =
      "background:#17304f;color:#dcc46e;font:700 16px/1.4 Tahoma,sans-serif;padding:8px 14px;border-radius:0 4px 4px 0;";
    const badgeLeft =
      "background:#0c2b26;color:#f6f3ea;font:500 12px/1.4 Tahoma,sans-serif;padding:8px 14px;border-radius:4px 0 0 4px;";
    const gold = "color:#dcc46e;font:600 13px/1.8 Tahoma,sans-serif;";
    const key = "color:#8fd1c4;font:500 12px/1.8 Tahoma,sans-serif;";
    const value = "color:#f6f3ea;font:500 12px/1.8 Tahoma,sans-serif;";

    console.log(
      "%c◆ اشکان صادقی %c توسعه‌دهنده فول‌استک ",
      badge,
      badgeLeft,
    );
    console.log(
      "%cاز دیدن این صفحه خوشت آمد؟ بیا با هم یک چیز خوب بسازیم.",
      gold,
    );
    console.log(
      `%cگیت‌هاب  %c${DEVELOPER.github}\n%cوب‌سایت %c${DEVELOPER.website}\n%cوضعیت  %cآماده همکاری در پروژه‌های جدید`,
      key,
      value,
      key,
      value,
      key,
      value,
    );
  }, []);

  return null;
}
