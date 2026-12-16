import type { Metadata, Viewport } from "next";
import { Jost, Marcellus, Vazirmatn } from "next/font/google";
import { DevConsoleSignature } from "@/components/DevConsoleSignature";
import "./globals.css";

const vazirmatn = Vazirmatn({
  variable: "--font-vazirmatn",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const marcellus = Marcellus({
  variable: "--font-marcellus",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "کوروش پارس | تبلیغات محیطی و برندینگ در شیراز",
    template: "%s | کوروش پارس",
  },
  description:
    "کوروش پارس، مجموعه‌ای شیرازی در حوزه تبلیغات محیطی، اجاره تابلوهای تبلیغاتی، مدیریت شبکه‌های اجتماعی و طراحی و توسعه وب‌سایت.",
  keywords: [
    "کوروش پارس",
    "تبلیغات محیطی شیراز",
    "اجاره تابلو تبلیغاتی شیراز",
    "بیلبورد شیراز",
    "طراحی وب‌سایت شیراز",
    "مدیریت شبکه‌های اجتماعی",
  ],
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "کوروش پارس",
    title: "کوروش پارس | شهر، صحنه‌ی دیده‌شدن شماست.",
    description:
      "از تبلیغات محیطی تا مدیریت شبکه‌های اجتماعی و طراحی وب‌سایت، همراه شما در ساخت حضوری ماندگار در شیراز.",
  },
};

export const viewport: Viewport = {
  themeColor: "#17304F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} ${marcellus.variable} ${jost.variable}`}
    >
      <body>
        <a className="skip-link" href="#main">
          رفتن به محتوای اصلی
        </a>
        <DevConsoleSignature />
        {children}
      </body>
    </html>
  );
}
