import Nav from "./components/Nav";
import HeroSequence from "./components/HeroSequence";
import Services from "./components/Services";
import HowItWorks from "./components/HowItWorks";
import About from "./components/About";
import Experience from "./components/Experience";
import Connect from "./components/Connect";
import Footer from "./components/Footer";
import { SITE_URL, SITE_DESCRIPTION, brand, CONTACT_EMAIL, services, social } from "./lib/content";

// 店舗や事務所を構えていないので LocalBusiness 系（住所が必須）ではなく Organization とする。
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: brand.name,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
      description: SITE_DESCRIPTION,
      email: CONTACT_EMAIL,
      areaServed: "JP",
      sameAs: Object.values(social).filter(Boolean),
      makesOffer: services.items.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.body },
      })),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: brand.name,
      inLanguage: "ja",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Nav overlay />
      <main className="flex-1">
        <HeroSequence />
        <Services />
        <HowItWorks />
        <About />
        <Experience />
        <Connect />
      </main>
      <Footer />
    </>
  );
}
