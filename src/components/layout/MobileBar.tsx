"use client";
import { BookOpen, MessageSquareText } from "lucide-react";
import { useEnquiry } from "@/components/providers";
import { hasWhatsApp } from "@/config/contact";
import { WhatsAppIcon } from "@/components/ui/icons";
import { whatsappUrl } from "@/lib/whatsapp";
import { track } from "@/lib/tracking";
import { EVENTS } from "@/config/analytics";

/** Fixed bottom action bar for phones. Hidden from md upward. */
export function MobileBar() {
  const { open, selectedProgram } = useEnquiry();
  return (
    <nav
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_-12px_rgba(23,29,43,0.18)] backdrop-blur md:hidden"
    >
      <ul className={`grid ${hasWhatsApp ? "grid-cols-3" : "grid-cols-2"} gap-2 p-2`}>
        <li>
          <a href="/#programs" className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl text-[12px] font-semibold text-ink active:bg-ivory">
            <BookOpen size={20} aria-hidden="true" />
            Explore Courses
          </a>
        </li>
        {hasWhatsApp && (
          <li>
            <a
              href={whatsappUrl(selectedProgram)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track(EVENTS.whatsappClick, { section: "mobile-bar", course: selectedProgram })}
              className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl text-[12px] font-semibold text-[#128C4A] active:bg-ivory"
            >
              <WhatsAppIcon size={20} />
              WhatsApp
            </a>
          </li>
        )}
        <li>
          <button
            type="button"
            onClick={() => open({ section: "mobile-bar" })}
            className="flex min-h-[56px] w-full flex-col items-center justify-center gap-0.5 rounded-xl bg-brand text-[12px] font-semibold text-white"
          >
            <MessageSquareText size={20} aria-hidden="true" />
            Enquire Now
          </button>
        </li>
      </ul>
    </nav>
  );
}
