"use client";
import Link from "next/link";
import { Instagram, Mail, Phone, MapPin } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { university, operator } from "@/config/university";
import { contact } from "@/config/contact";
import { courses } from "@/config/courses";
import { useEnquiry } from "@/components/providers";
import { FacebookIcon, YouTubeIcon, LinkedInIcon } from "@/components/ui/icons";
import { track } from "@/lib/tracking";
import { EVENTS } from "@/config/analytics";

export function Footer() {
  const { open } = useEnquiry();
  const socials = [
    { href: contact.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: contact.social.youtube, label: "YouTube", Icon: YouTubeIcon },
    { href: contact.social.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
  ].filter((s) => s.href);

  return (
    <footer data-no-float className="border-t border-line bg-white pb-6">
      <div className="container-x grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr] lg:gap-12 lg:py-14">
        <div>
          <Logo showLocation={false} emblemClass="h-14 w-14" />
          <p className="mt-5 flex items-center gap-2 text-sm text-muted"><MapPin size={16} aria-hidden="true" /> {university.address ? `${university.address.street}, ${university.address.locality}, ${university.address.postalCode}` : university.locationLabel}</p>
          {contact.social.instagram && (
            <a
              href={contact.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram: @sruraipurofficial (opens in a new tab)"
              className="mt-2 flex items-center gap-2 text-sm font-semibold text-crimson hover:underline"
            >
              <Instagram size={16} aria-hidden="true" /> @sruraipurofficial
            </a>
          )}
          {contact.phone && (
            <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="mt-2 flex items-center gap-2 text-sm hover:text-crimson"><Phone size={16} aria-hidden="true" /> {contact.phone}</a>
          )}
          {contact.email && (
            <a href={`mailto:${contact.email}`} aria-label={`Email ${contact.email}`} className="mt-2 flex items-center gap-2 text-sm font-semibold text-crimson hover:underline"><Mail size={16} aria-hidden="true" /> {contact.email}</a>
          )}
          {socials.length > 0 && (
            <div className="mt-6 flex gap-2">
              {socials.map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`SRU on ${label}`} className="grid h-11 w-11 place-items-center rounded-full border border-line transition hover:border-orange hover:text-crimson">
                  <Icon />
                </a>
              ))}
            </div>
          )}
        </div>

        <nav aria-label="Academic programs">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Academic programs</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {courses.slice(0, 8).map((c) => (
              <li key={c.id}>
                <button onClick={() => open({ program: c.name, section: "footer" })} className="text-left transition hover:text-crimson">{c.name} <span className="text-muted">· {c.fullName}</span></button>
              </li>
            ))}
            <li><a href="/#programs" className="font-semibold text-crimson">View all programs</a></li>
          </ul>
        </nav>

        <nav aria-label="Admissions">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Admissions</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><button onClick={() => open({ section: "footer" })} className="transition hover:text-crimson">Admissions enquiry</button></li>
            <li><button onClick={() => open({ intent: "counselling", section: "footer" })} className="transition hover:text-crimson">Counselling call</button></li>
            <li><button onClick={() => open({ intent: "scholarship", section: "footer" })} className="transition hover:text-crimson">Scholarship enquiry</button></li>
            <li><button onClick={() => open({ intent: "brochure", section: "footer" })} className="transition hover:text-crimson">Request brochure</button></li>
            {contact.applicationUrl && (
              <li><a href={contact.applicationUrl} target="_blank" rel="noopener noreferrer" onClick={() => track(EVENTS.applicationClick, { section: "footer" })} className="font-semibold text-crimson">Apply on official portal</a></li>
            )}
          </ul>
        </nav>

        <nav aria-label="Legal">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Legal</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/privacy" className="transition hover:text-crimson">Privacy Policy</Link></li>
            <li><Link href="/terms" className="transition hover:text-crimson">Terms and Conditions</Link></li>
            <li><Link href="/photography" className="transition hover:text-crimson">Photography information</Link></li>
          </ul>
        </nav>
      </div>

      <div className="container-x border-t border-line pt-6 text-xs leading-relaxed text-muted">
        {operator.name && (
          <p className="mb-3 rounded-xl bg-ivory p-4 text-[13px] text-ink/80">
            <strong>Operator disclosure:</strong> This admissions enquiry page is operated by {operator.name}, {operator.relationship}. Official information is published at{" "}
            <a href={university.website} className="font-semibold text-crimson underline" target="_blank" rel="noopener noreferrer">sruraipur.ac.in</a>.
          </p>
        )}
        <p>Statistics and placement figures are university-reported and subject to confirmation. They do not guarantee outcomes for any individual student. Scholarship availability, eligibility, fees and programme details are subject to university policies and are confirmed by the university.</p>
        <p className="mt-3">© {new Date().getFullYear()} {university.name}, {university.locationLabel}. All rights reserved.</p>
      </div>
    </footer>
  );
}
