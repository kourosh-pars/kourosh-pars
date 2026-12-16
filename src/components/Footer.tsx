import { BrandEmblem } from "@/components/BrandEmblem";
import { BrandPattern } from "@/components/BrandPattern";
import { SITE } from "@/lib/site";

export function Footer() {
  return (
    <footer className="site-footer">
      <BrandPattern
        className="site-footer__pattern"
        uid="footer-pattern"
        opacity={0.1}
      />
      <div className="container">
        <div className="site-footer__top">
          <div>
            <a
              className="brand brand--light"
              href="#home"
              aria-label="کوروش پارس — بازگشت به بالا"
            >
              <BrandEmblem className="brand__emblem" tone="light" />
              <span className="brand__text">
                <span className="brand__name">کوروش پارس</span>
                <span className="brand__latin">KOUROSH PARS</span>
              </span>
            </a>
            <p className="footer-brand__desc">
              مجموعه‌ای شیرازی در حوزه تبلیغات محیطی، مدیریت شبکه‌های اجتماعی و
              طراحی و توسعه وب‌سایت؛ همراه برندها برای دیده‌شدن در شهر و فضای
              دیجیتال.
            </p>
          </div>

          <div>
            <h3 className="footer-col__title">دسترسی سریع</h3>
            <ul className="footer-col__list">
              <li>
                <a className="footer-col__link" href="#home">
                  خانه
                </a>
              </li>
              <li>
                <a className="footer-col__link" href="#map">
                  نقشه و تابلوها
                </a>
              </li>
              <li>
                <a className="footer-col__link" href="#portfolio">
                  نمونه‌کارها
                </a>
              </li>
              <li>
                <a className="footer-col__link" href="#about">
                  درباره ما
                </a>
              </li>
              <li>
                <a className="footer-col__link" href="#contact">
                  تماس با ما
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col__title">خدمات</h3>
            <ul className="footer-col__list">
              <li>
                <a className="footer-col__link" href="#services">
                  اجاره تابلوهای تبلیغاتی
                </a>
              </li>
              <li>
                <a className="footer-col__link" href="#services">
                  مدیریت شبکه‌های اجتماعی
                </a>
              </li>
              <li>
                <a className="footer-col__link" href="#services">
                  طراحی و توسعه وب‌سایت
                </a>
              </li>
              <li>
                <span className="footer-col__link" style={{ opacity: 0.7 }}>
                  {SITE.city}، ایران
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span
            style={{
              fontFamily: "var(--font-fa)",
              direction: "rtl",
              letterSpacing: 0,
            }}
          >
            © کوروش پارس — تمامی حقوق محفوظ است.
          </span>
          <span>KOUROSH PARS · SHIRAZ</span>
        </div>
      </div>
    </footer>
  );
}
