import { BrandPattern } from "@/components/BrandPattern";
import { ShirazScene } from "@/components/art/ShirazScene";
import { Reveal } from "@/components/Reveal";

const PILLARS = [
  {
    number: "۰۱",
    title: "شناخت شهر",
    text: "مسیرها، محله‌ها و ریتم روزانه شیراز را می‌شناسیم.",
  },
  {
    number: "۰۲",
    title: "روایت بصری",
    text: "هر کمپین را با زبان تصویری منسجم برند طراحی می‌کنیم.",
  },
  {
    number: "۰۳",
    title: "اجرای منسجم",
    text: "از تابلو تا وب و شبکه‌های اجتماعی، یک صدا و یک تجربه.",
  },
];

export function Story() {
  return (
    <section
      id="about"
      className="section section--emerald story"
      aria-labelledby="story-title"
    >
      <BrandPattern
        className="story__pattern"
        uid="story-pattern"
        opacity={0.14}
      />
      <div className="container">
        <div className="story__grid">
          <Reveal className="story__art">
            <div className="story__scene">
              <ShirazScene uid="story-shiraz" />
            </div>
            <div className="story__caption">
              <span>شیراز — از کوهپایه‌های شمال تا قلب بافت تاریخی</span>
              <strong>SHIRAZ · IRAN</strong>
            </div>
          </Reveal>

          <Reveal className="story__copy" delay={100}>
            <span className="story__label">Kourosh Pars · Shiraz</span>
            <h2 id="story-title" className="story__title">
              از دل شیراز، برای <em>دیده‌شدن</em> برند شما.
            </h2>
            <p className="story__text">
              شیراز شهر روایت‌هاست؛ شهری که معماری، باغ‌ها و خیابان‌هایش هر روز
              با هزاران نفر حرف می‌زنند. کوروش پارس با شناخت همین شهر، برندها را
              در نقاطی قرار می‌دهد که دیده شوند و در ذهن بمانند.
            </p>
            <p className="story__text">
              ما تبلیغات محیطی، محتوای شبکه‌های اجتماعی و وب‌سایت را به‌عنوان
              بخش‌هایی از یک تجربه‌ی واحد طراحی می‌کنیم؛ تجربه‌ای که اعتماد
              می‌سازد و حضور برند را در شهر و فضای دیجیتال پیوسته نگه می‌دارد.
            </p>

            <div className="story__pillars">
              {PILLARS.map((pillar) => (
                <div key={pillar.number} className="story__pillar">
                  <span className="story__pillar-num">{pillar.number}</span>
                  <span className="story__pillar-title">{pillar.title}</span>
                  <span className="story__pillar-text">{pillar.text}</span>
                </div>
              ))}
            </div>

            <a href="#contact" className="link-arrow">
              شروع گفت‌وگو با کوروش پارس
              <span aria-hidden="true">←</span>
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
