import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { operator, university } from "@/config/university";
import { contact } from "@/config/contact";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How your admission enquiry details are collected, used and protected.",
  alternates: { canonical: "/privacy" },
};

const updated = "15 December 2026";

export default function Privacy() {
  const who = operator.name
    ? `${operator.name} (the ${operator.relationship}) operates this page on behalf of ${university.name}`
    : `${university.name}, ${university.locationLabel}, operates this page`;
  const email = operator.privacyEmail || contact.email;
  return (
    <>
      <Header />
      <main id="main" className="container-x max-w-3xl pb-24 pt-[calc(68px+3rem)]">
        <h1 className="h-display text-4xl sm:text-5xl">Privacy Policy</h1>
        <p className="mt-3 text-sm text-muted">Last updated: {updated}</p>
        <div className="prose-sru mt-10 space-y-8 leading-relaxed text-ink/90 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6">
          <section>
            <h2>Who we are</h2>
            <p>{who}. This page collects admission enquiries for the {university.admissionYear} academic year.</p>
          </section>
          <section>
            <h2>What we collect</h2>
            <ul>
              <li>Details you enter: name, mobile number, state, city or district, qualification, previous percentage (scholarship enquiries), programme of interest, preferred admission year and preferred call time.</li>
              <li>Your consent choice, with the wording shown and the time you gave it.</li>
              <li>Campaign information such as UTM parameters and ad click identifiers, to know which advertisement brought you here.</li>
              <li>A one-way hashed form of your IP address, used only to prevent abuse and spam.</li>
            </ul>
          </section>
          <section>
            <h2>Why we use it</h2>
            <ul>
              <li>To contact you by phone call, SMS and WhatsApp about your admission enquiry, courses, eligibility, fees and scholarships.</li>
              <li>To prevent duplicate and fraudulent submissions.</li>
              <li>To measure and improve how our admission information reaches students, only where you accept analytics cookies.</li>
            </ul>
            <p className="mt-3">We do not sell your personal information. We do not send your name, phone number or other personal details to advertising or analytics platforms.</p>
          </section>
          <section>
            <h2>Who receives it</h2>
            <p>Your enquiry is shared with the university's admission counsellors and with service providers that store and route enquiries on our behalf (such as customer-relationship, messaging, email and hosting providers), strictly for handling your enquiry.</p>
          </section>
          <section>
            <h2>Cookies and analytics</h2>
            <p>Analytics and advertising tools (for example Google Analytics, Google Ads, Meta Pixel and Microsoft Clarity) load only if you click Accept on the cookie notice. If you decline, they do not load. Your choice is stored in your browser and you can clear it at any time by clearing site data.</p>
          </section>
          <section>
            <h2>Students under 18</h2>
            <p>If you are under 18, please submit this form with the knowledge and agreement of your parent or guardian. A parent or guardian may contact us to review or delete an enquiry made for their child.</p>
          </section>
          <section>
            <h2>How long we keep it</h2>
            <p>We keep enquiry details for as long as needed to handle your admission enquiry and the related admission cycle, and then delete or anonymise them unless the law requires otherwise.</p>
          </section>
          <section>
            <h2>Your rights</h2>
            <p>You may ask to access, correct or erase your details, to withdraw your consent, or to stop calls and messages at any time. Under applicable Indian law, including the Digital Personal Data Protection Act, 2023, you may also raise a grievance with us.</p>
            <p className="mt-3">
              To exercise these rights, contact us{email ? <> at <a className="font-semibold text-crimson underline" href={`mailto:${email}`}>{email}</a></> : <> through the admissions contact details published at <a className="font-semibold text-crimson underline" href={university.website}>sruraipur.ac.in</a></>}.
            </p>
          </section>
          <p className="text-sm text-muted"><Link href="/" className="font-semibold text-crimson underline">Back to admissions</Link></p>
        </div>
      </main>
    </>
  );
}
