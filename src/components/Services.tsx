import {
  BillboardServiceArt,
  SocialServiceArt,
  WebServiceArt,
} from "@/components/art/ServiceArt";
import { Reveal } from "@/components/Reveal";
import { SERVICES } from "@/lib/site";

function ServiceArt({ kind }: { kind: (typeof SERVICES)[number]["art"] }) {
  if (kind === "billboard") {
    return <BillboardServiceArt uid="svc-billboard" />;
  }
  if (kind === "social") {
    return <SocialServiceArt uid="svc-social" />;
  }
  return <WebServiceArt uid="svc-web" />;
}

export function Services() {
  return (
    <section
      id="services"
      className="section section--ivory services-section"
      aria-labelledby="services-title"
    >
      <div className="container">
        <Reveal className="section-head">
          <div>
            <div className="section-head__meta">
              <span className="section-num">۰۴</span>
              <span className="eyebrow">What We Do</span>
            </div>
            <h2 id="services-title" className="section-title">
              سه مسیر برای <em>دیده‌شدن</em> برند شما
            </h2>
          </div>
          <p className="section-lead">
            هر برند داستان خودش را دارد؛ ما ابزار درست را انتخاب می‌کنیم — از
            تابلوی خیابان تا صفحه‌ی گوشی مخاطب — تا این داستان درست و
            به‌یادماندنی روایت شود.
          </p>
        </Reveal>

        <div className="services-list">
          {SERVICES.map((service, index) => (
            <Reveal
              as="article"
              key={service.id}
              delay={index * 60}
              className={`service ${service.reverse ? "service--reverse" : ""} ${
                service.dark ? "service--dark" : ""
              }`}
            >
              <div className="service__art">
                <span className="service__index" aria-hidden="true">
                  {service.number}
                </span>
                <div
                  className={`service__frame ${
                    index === 1
                      ? "service__frame--tall"
                      : "service__frame--wide"
                  }`}
                >
                  <ServiceArt kind={service.art} />
                </div>
              </div>

              <div className="service__content">
                <div className="service__meta">
                  <span className="service__meta-line" aria-hidden="true" />
                  <span className="service__meta-text">{service.meta}</span>
                </div>
                <h3 className="service__title">{service.title}</h3>
                <p className="service__subtitle">{service.subtitle}</p>
                <p className="service__desc">{service.description}</p>
                <ul className="service__features">
                  {service.features.map((feature) => (
                    <li key={feature} className="service__feature">
                      {feature}
                    </li>
                  ))}
                </ul>
                <a href={service.cta.href} className="link-arrow">
                  {service.cta.label}
                  <span aria-hidden="true">←</span>
                </a>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
