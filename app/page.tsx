import Nav from "./components/Nav";
import Hero from "./components/Hero";
import ServiceFork from "./components/ServiceFork";
import TrackInbound from "./components/TrackInbound";
import TrackRecruiting from "./components/TrackRecruiting";
import Proof from "./components/Proof";
import PhotoBand from "./components/PhotoBand";
import About from "./components/About";
import Experience from "./components/Experience";
import Connect from "./components/Connect";
import Footer from "./components/Footer";
import { SITE_URL, brand, CONTACT_EMAIL } from "./lib/content";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: brand.name,
  description: "浅草のホテル現場を知る個人のWeb支援。海外集客の多言語サイトと、求人・採用ページの改善。",
  url: SITE_URL,
  email: CONTACT_EMAIL,
  areaServed: "JP",
  knowsAbout: ["多言語ウェブ", "ローカル検索", "Next.js", "ホテルのウェブ", "求人・採用ページ"],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Nav />
      <main className="flex-1">
        <Hero />
        <ServiceFork />
        <TrackInbound />
        <TrackRecruiting />
        <Proof />
        <PhotoBand
          src="/interim/hotel-band.jpg"
          alt="浅草の街並み（東京スカイツリー）"
          quote={"派手さより、丁寧さ。\n現場を知る人間が、つくります。"}
          caption="KIP FUJITA — ASAKUSA, TOKYO"
        />
        <About />
        <Experience />
        <Connect />
      </main>
      <Footer />
    </>
  );
}
