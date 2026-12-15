import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { operator, university } from "@/config/university";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms for using the SRU admissions enquiry page.",
  alternates: { canonical: "/terms" },
};

export default function Terms() {
  return (
    <>
      <Header />
      <main id="main" className="container-x max-w-3xl pb-24 pt-[calc(68px+3rem)]">
        <h1 className="h-display text-4xl sm:text-5xl">Terms and Conditions</h1>
        <p className="mt-3 text-sm text-muted">Last updated: 15 December 2026</p>
        <div className="mt-10 space-y-8 leading-relaxed text-ink/90 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold">
          <section>
            <h2>About this page</h2>
            <p>
              This page helps prospective students and parents request admission guidance for {university.name}, {university.locationLabel}.
              {operator.name ? ` It is operated by ${operator.name}, ${operator.relationship}.` : ""} Submitting an enquiry is not an application and does not guarantee admission, a seat, a scholarship or a placement.
            </p>
          </section>
          <section>
            <h2>Information accuracy</h2>
            <p>Courses, eligibility, fees, scholarships, recognition and statistics can change and are confirmed by the university for each admission cycle. Figures on this page are university-reported. Where details are not shown here, a counsellor will confirm them.</p>
          </section>
          <section>
            <h2>Scholarships and placements</h2>
            <p>Scholarship availability and eligibility are subject to university policies. Placement figures describe past batches and are not a promise about any individual student's outcome.</p>
          </section>
          <section>
            <h2>Your responsibilities</h2>
            <p>Please give accurate information and use only your own contact details, or those of a family member who has agreed. Do not submit false or automated enquiries.</p>
          </section>
          <section>
            <h2>Privacy</h2>
            <p>How we handle your details is explained in the <Link href="/privacy" className="font-semibold text-crimson underline">Privacy Policy</Link>.</p>
          </section>
          <section>
            <h2>Official source</h2>
            <p>The official admission process and notifications are published by the university at <a href={university.website} className="font-semibold text-crimson underline">sruraipur.ac.in</a>.</p>
          </section>
          <p className="text-sm"><Link href="/" className="font-semibold text-crimson underline">Back to admissions</Link></p>
        </div>
      </main>
    </>
  );
}
