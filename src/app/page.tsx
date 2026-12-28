import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Ticker } from "@/components/Ticker";
import { BillboardMap } from "@/components/BillboardMap";
import { Services } from "@/components/Services";
import { PortfolioGallery } from "@/components/PortfolioGallery";
import { Story } from "@/components/Story";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { getBillboards, getPortfolio } from "@/lib/data/content";
import { isAdminAuthenticated } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [billboardsResult, portfolioResult, isAdmin] = await Promise.all([
    getBillboards(),
    getPortfolio(),
    isAdminAuthenticated(),
  ]);

  const featured =
    billboardsResult.data.find((item) => item.featured) ??
    billboardsResult.data[0] ??
    null;

  return (
    <>
      <Header />
      <main id="main">
        <Hero featured={featured} />
        <Ticker />
        <BillboardMap
          billboards={billboardsResult.data}
          source={billboardsResult.source}
          isAdmin={isAdmin}
        />
        <Services />

        <section
          id="portfolio"
          className="section portfolio-section"
          aria-labelledby="portfolio-title"
        >
          <div className="container">
            <Reveal className="section-head">
              <div>
                <div className="section-head__meta">
                  <span className="section-num">۰۵</span>
                  <span className="eyebrow">Selected Work</span>
                </div>
                <h2 id="portfolio-title" className="section-title">
                  کارهایی که در شهر <em>دیده</em> شدند
                </h2>
              </div>
              <p className="section-lead">
                منتخبی از کمپین‌های محیطی، حضور دیجیتال و پروژه‌های وب. برای
                مشاهده جزئیات هر پروژه یا گفت‌وگو درباره نمونه مشابه، با ما در
                تماس باشید.
              </p>
            </Reveal>

            <PortfolioGallery items={portfolioResult.data} />
          </div>
        </section>

        <Story />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
