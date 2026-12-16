import type { Metadata } from "next";
import { DeveloperProfile } from "@/components/DeveloperProfile";

export const metadata: Metadata = {
  title: "اشکان صادقی — توسعه‌دهنده وب",
  description:
    "اشکان صادقی، توسعه‌دهنده فول‌استک؛ ساخت وب‌اپلیکیشن‌های سریع و دقیق با Next.js، React، TypeScript و Supabase. آماده همکاری در پروژه‌های جدید.",
  alternates: { canonical: "/developer" },
  openGraph: {
    type: "profile",
    title: "اشکان صادقی — توسعه‌دهنده فول‌استک",
    description:
      "وب‌اپلیکیشن‌های سریع و دقیق با Next.js، React، TypeScript و Supabase. آماده همکاری در پروژه‌های جدید.",
    url: "/developer",
  },
  twitter: {
    card: "summary_large_image",
    title: "اشکان صادقی — توسعه‌دهنده فول‌استک",
    description:
      "وب‌اپلیکیشن‌های سریع و دقیق با Next.js، React، TypeScript و Supabase.",
  },
};

export default function DeveloperPage() {
  return <DeveloperProfile />;
}
