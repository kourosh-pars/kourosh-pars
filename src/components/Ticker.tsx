const ITEMS = [
  "تبلیغات محیطی شیراز",
  "اجاره تابلوهای تبلیغاتی",
  "مدیریت شبکه‌های اجتماعی",
  "طراحی و توسعه وب‌سایت",
  "کمپین‌های ۳۶۰ درجه",
];

export function Ticker() {
  return (
    <div className="ticker">
      <div className="container ticker__inner">
        {ITEMS.map((item) => (
          <span key={item} className="ticker__item">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
