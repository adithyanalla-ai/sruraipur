"use client";
import { useEffect, useState } from "react";
import { hasWhatsApp } from "@/config/contact";
import { WhatsAppIcon } from "@/components/ui/icons";
import { useEnquiry } from "@/components/providers";
import { whatsappUrl } from "@/lib/whatsapp";
import { track } from "@/lib/tracking";
import { EVENTS } from "@/config/analytics";

/**
 * Desktop floating WhatsApp button. It hides itself while any element marked [data-no-float]
 * (forms, final CTA, footer) is on screen so it never overlaps important content.
 */
export function FloatingWhatsApp() {
  const [hidden, setHidden] = useState(false);
  const { selectedProgram } = useEnquiry();

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll("[data-no-float]"));
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
      setHidden(visible.size > 0);
    }, { threshold: 0.05 });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  if (!hasWhatsApp) return null;
  return (
    <a
      href={whatsappUrl(selectedProgram)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with admissions on WhatsApp"
      tabIndex={hidden ? -1 : 0}
      onClick={() => track(EVENTS.whatsappClick, { section: "floating", course: selectedProgram })}
      className={`fixed bottom-6 right-6 z-40 hidden items-center gap-2 rounded-full bg-[#25D366] px-5 py-3.5 text-[15px] font-semibold text-white shadow-[0_18px_40px_-12px_rgba(18,140,74,0.6)] transition duration-300 hover:-translate-y-1 md:flex ${
        hidden ? "pointer-events-none translate-y-4 opacity-0" : "opacity-100"
      }`}
    >
      <WhatsAppIcon size={22} />
      Chat with us
    </a>
  );
}
