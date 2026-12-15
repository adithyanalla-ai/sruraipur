import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { TrustStats } from "@/components/sections/TrustStats";
import { EnquirySection } from "@/components/sections/EnquirySection";
import { Programs } from "@/components/sections/Programs";
import { Advantage } from "@/components/sections/Advantage";
import { Placements } from "@/components/sections/Placements";
import { Campus } from "@/components/sections/Campus";
import { Scholarships } from "@/components/sections/Scholarships";
import { Innovation } from "@/components/sections/Innovation";
import { Parents } from "@/components/sections/Parents";
import { Process } from "@/components/sections/Process";
import { FaqSection } from "@/components/sections/Faq";
import { FinalCta } from "@/components/sections/FinalCta";
import { JsonLd } from "@/components/layout/JsonLd";

import { getAnnouncements } from "@/lib/server/announcements";

/** Re-generated hourly so announcement expiry / feed updates take effect without a redeploy. */
export const revalidate = 3600;

export default async function Home() {
  const announcements = (await getAnnouncements()).map(({ id, title, href, category }) => ({ id, title, href, category }));
  return (
    <>
      <JsonLd />
      <Header announcements={announcements} />
      <main id="main">
        <Hero />
        <TrustStats />
        <EnquirySection />
        <Programs />
        <Advantage />
        <Placements />
        <Campus />
        <Scholarships />
        <Innovation />
        <Parents />
        <Process />
        <FaqSection />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
