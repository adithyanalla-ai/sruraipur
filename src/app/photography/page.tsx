import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { university } from "@/config/university";

export const metadata: Metadata = {
  title: "Photography information",
  description: "How images on the SRU admissions page are sourced and what they represent.",
  alternates: { canonical: "/photography" },
};

export default function Photography() {
  return (
    <>
      <Header />
      <main id="main" className="container-x max-w-3xl pb-24 pt-[calc(68px+3rem)]">
        <h1 className="h-display text-4xl sm:text-5xl">Photography information</h1>
        <div className="mt-10 space-y-8 leading-relaxed text-ink/90 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold">
          <section>
            <h2>Illustrative visuals</h2>
            <p>
              Many photographs and illustrations on this admissions page are illustrative representations created to convey the spirit of student life, learning and careers.
              Unless an image is specifically identified as a verified photograph, it does not depict actual students, staff, classrooms, laboratories, hostels, events, placement drives or achievements of {university.name}.
            </p>
          </section>
          <section>
            <h2>Facilities and outcomes</h2>
            <p>Please confirm facilities, programmes, fees, scholarships and placement information directly with the university or an admissions counsellor. Statistics shown on the page are university-reported and do not guarantee outcomes for any individual student.</p>
          </section>
          <section>
            <h2>Company names and logos</h2>
            <p>Recruiter names and logos belong to their respective owners and are shown to indicate companies reported by the university. Their display does not imply endorsement or a current recruitment agreement.</p>
          </section>
          <section>
            <h2>Verified photographs</h2>
            <p>Verified photographs of the campus and events will replace illustrative images as they are supplied and confirmed by the university.</p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
