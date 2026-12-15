"use client";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { NewsTicker } from "@/components/layout/NewsTicker";
import type { Announcement } from "@/data/announcements";
import { Logo } from "@/components/ui/Logo";
import { EnquireButton, WhatsAppButton } from "@/components/ui/Buttons";
import { hasWhatsApp } from "@/config/contact";
import { WhatsAppIcon } from "@/components/ui/icons";
import { track } from "@/lib/tracking";
import { EVENTS } from "@/config/analytics";
import { whatsappUrl } from "@/lib/whatsapp";

export const navLinks = [
  { href: "/#about", label: "About SRU" },
  { href: "/#programs", label: "Programs" },
  { href: "/#placements", label: "Placements" },
  { href: "/#campus", label: "Campus Life" },
  { href: "/#scholarships", label: "Scholarships" },
];

export function Header({ announcements = [] }: { announcements?: Pick<Announcement, "id" | "title" | "href" | "category">[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("keydown", esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = prev;
    };
  }, [menu]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "border-b border-line/80 bg-ivory/85 shadow-[0_6px_24px_-14px_rgba(23,29,43,0.25)] backdrop-blur-xl" : "border-b border-transparent bg-ivory"
      }`}
    >
      {announcements.length > 0 ? <NewsTicker items={announcements} /> : <style>{":root{--ticker-h:0px!important}"}</style>}
      <div className="container-x flex h-[var(--nav-h)] items-center justify-between gap-3">
        <a href="/#top" aria-label="Shri Rawatpura Sarkar University, home" className="shrink-0">
          <Logo priority />
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-0.5 xl:gap-1 lg:flex">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="rounded-full px-3.5 py-2 text-[14px] font-semibold text-ink/80 transition hover:bg-white hover:text-crimson xl:px-4">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {hasWhatsApp && (
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              onClick={() => track(EVENTS.whatsappClick, { section: "header" })}
              className="hidden h-12 w-12 place-items-center rounded-full border border-line bg-white text-[#128C4A] transition hover:-translate-y-0.5 hover:border-[#25D366] sm:grid"
            >
              <WhatsAppIcon size={22} />
            </a>
          )}
          <EnquireButton section="header" className="btn-primary hidden !min-h-[44px] whitespace-nowrap !px-5 !text-[14px] sm:inline-flex">
            Enquire Now
          </EnquireButton>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full border border-line bg-white lg:hidden"
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
            aria-controls="mobile-menu"
            onClick={() => setMenu((m) => !m)}
          >
            {menu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menu && (
        <div id="mobile-menu" className="fixed inset-x-0 top-[var(--header-h)] bottom-0 z-40 overflow-y-auto bg-ivory px-5 pb-28 pt-4 lg:hidden">
          <nav aria-label="Mobile primary" className="flex flex-col">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setMenu(false)} className="border-b border-line py-4 text-xl font-semibold">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="mt-6 grid gap-3" onClick={() => setMenu(false)}>
            <EnquireButton section="mobile-menu" className="btn-primary w-full">Enquire Now</EnquireButton>
            <WhatsAppButton section="mobile-menu" className="btn-ghost w-full">Chat on WhatsApp</WhatsAppButton>
          </div>
        </div>
      )}
    </header>
  );
}
