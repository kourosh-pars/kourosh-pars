import type { Metadata } from "next";
import { NotWordPress } from "@/components/NotWordPress";

export const metadata: Metadata = {
  title: "وردپرسی نیست — wp-admin",
  description:
    "این وب‌سایت وردپرسی نیست؛ با Next.js و Supabase ساخته شده. طراحی و توسعه توسط اشکان صادقی.",
  robots: { index: false, follow: false },
};

export default function WpAdminPage() {
  return <NotWordPress variant="wp-admin" />;
}
