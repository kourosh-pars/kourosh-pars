/**
 * Global site configuration. Fill in verified contact details before launch;
 * anything left empty is rendered as a clearly labelled placeholder.
 */
export const SITE = {
  name: "کوروش پارس",
  latinName: "KOUROSH PARS",
  city: "شیراز",
  /** Set to a real number such as "+987112345678" when available. */
  phone: "",
  phoneDisplay: "",
  email: "",
  address: "شیراز، ایران — نشانی دقیق پس از ثبت اطلاعات تکمیل می‌شود",
  instagram: "",
  telegram: "",
  linkedin: "",
} as const;

export const NAV_LINKS = [
  { href: "#home", label: "خانه", index: "۰۱" },
  { href: "#services", label: "خدمات", index: "۰۲" },
  { href: "#map", label: "نقشه و تابلوها", index: "۰۳" },
  { href: "#portfolio", label: "نمونه‌کارها", index: "۰۴" },
  { href: "#about", label: "درباره ما", index: "۰۵" },
  { href: "#contact", label: "تماس با ما", index: "۰۶" },
] as const;

export const SERVICES = [
  {
    id: "billboards",
    number: "۰۱",
    meta: "Outdoor Advertising",
    title: "اجاره تابلوهای تبلیغاتی",
    subtitle: "حضور بزرگ در مقیاس شهر",
    description:
      "تابلوهای تبلیغاتی منتخب شیراز را با شناخت موقعیت، جریان مخاطب و زبان بصری برند شما انتخاب می‌کنیم؛ از طراحی گرافیک متناسب با ابعاد تابلو تا اجرا و پایش کمپین.",
    features: [
      "بیلبوردهای شهری و بزرگراهی",
      "انتخاب موقعیت بر اساس مخاطب",
      "طراحی گرافیک ویژه هر تابلو",
      "اجرا، نصب و پایش کمپین",
    ],
    cta: { label: "مشاهده نقشه تابلوها", href: "#map" },
    art: "billboard" as const,
    reverse: false,
    dark: false,
  },
  {
    id: "social",
    number: "۰۲",
    meta: "Social Media",
    title: "مدیریت شبکه‌های اجتماعی",
    subtitle: "روایت پیوسته‌ی برند، هر روز",
    description:
      "از استراتژی محتوا و تولید تصویر و ویدیو تا مدیریت روزانه صفحات و تحلیل عملکرد؛ حضوری منسجم و متمایز برای برند شما در فضای دیجیتال می‌سازیم.",
    features: [
      "استراتژی و تقویم محتوایی",
      "تولید محتوای تصویری و ویدیویی",
      "مدیریت و پاسخ‌گویی به جامعه",
      "گزارش ماهانه عملکرد و رشد",
    ],
    cta: { label: "گفت‌وگو درباره کمپین", href: "#contact" },
    art: "social" as const,
    reverse: true,
    dark: true,
  },
  {
    id: "web",
    number: "۰۳",
    meta: "Web Design & Development",
    title: "طراحی و توسعه وب‌سایت",
    subtitle: "تجربه‌ای دقیق، سریع و ماندگار",
    description:
      "وب‌سایت‌هایی طراحی و پیاده‌سازی می‌کنیم که هم هویت برند را درست روایت کنند و هم در عمل سریع، قابل دسترس و آماده رشد باشند؛ از سایت شرکتی تا فروشگاه و پرتال.",
    features: [
      "طراحی رابط و تجربه کاربری",
      "توسعه سریع و موبایل‌محور",
      "ساختار محتوایی و سئوی فنی",
      "پشتیبانی و بهبود مستمر",
    ],
    cta: { label: "شروع پروژه وب", href: "#contact" },
    art: "web" as const,
    reverse: false,
    dark: false,
  },
];
