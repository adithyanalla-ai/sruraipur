"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import type { LeadIntent } from "@/lib/leads/types";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { ScholarshipForm } from "@/components/forms/ScholarshipForm";
import { track } from "@/lib/tracking";
import { AdmissionsLabel } from "@/components/ui/AdmissionsLabel";
import { university } from "@/config/university";
import { EVENTS } from "@/config/analytics";

/* ── Enquiry modal / selected programme ─────────────────── */
export type Intent = LeadIntent;
interface OpenOpts {
  intent?: Intent;
  program?: string;
  section?: string;
}
interface EnquiryApi {
  open: (o?: OpenOpts) => void;
  close: () => void;
  selectedProgram: string;
  selectProgram: (p: string, section?: string) => void;
}
const EnquiryCtx = createContext<EnquiryApi | null>(null);
export function useEnquiry() {
  const c = useContext(EnquiryCtx);
  if (!c) throw new Error("useEnquiry outside provider");
  return c;
}

const COPY: Record<Intent, { title: string; sub: string }> = {
  course: { title: "Get Guidance on Your Chosen Program", sub: "Share a few details and a counsellor will call you about this program, its eligibility, fees and scholarships." },
  parent: { title: "Speak With an Admission Counsellor", sub: "Parents and students are both welcome. Ask anything about courses, campus, fees and scholarships." },
  enquiry: { title: "Get Admission Guidance", sub: "Share a few details and a counsellor will call you about courses, eligibility, fees and scholarships." },
  counselling: { title: "Schedule a Counselling Call", sub: "Parents and students are both welcome. Tell us when you are free and we will call you." },
  scholarship: { title: "Check Scholarship Opportunities", sub: "Tell us about your academic record. Eligibility is confirmed by the university." },
  brochure: { title: "Request the University Brochure", sub: "Share your details and our team will send the brochure and answer any questions." },
};

export function Providers({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ open: boolean; intent: Intent; section?: string }>({ open: false, intent: "enquiry" });
  const [selectedProgram, setSelectedProgram] = useState("");
  const lastFocus = useRef<HTMLElement | null>(null);

  const lastTracked = useRef("");
  const selectProgram = useCallback((p: string, section?: string) => {
    setSelectedProgram(p);
    if (p && p !== "Not sure yet" && p !== lastTracked.current) {
      lastTracked.current = p;
      track(EVENTS.courseSelect, { course: p, section });
    }
  }, []);

  const open = useCallback(
    (o: OpenOpts = {}) => {
      lastFocus.current = document.activeElement as HTMLElement;
      if (o.program) selectProgram(o.program, o.section);
      // A programme-specific enquiry is recorded as a course enquiry unless the caller says otherwise.
      setState({ open: true, intent: o.intent ?? (o.program ? "course" : "enquiry"), section: o.section });
    },
    [selectProgram],
  );
  const close = useCallback(() => {
    setState((s) => ({ ...s, open: false }));
    setTimeout(() => lastFocus.current?.focus?.(), 0);
  }, []);

  const api = useMemo(() => ({ open, close, selectedProgram, selectProgram }), [open, close, selectedProgram, selectProgram]);

  return (
    <EnquiryCtx.Provider value={api}>
      {children}
      {state.open && <EnquiryModal intent={state.intent} program={selectedProgram} onClose={close} />}
    </EnquiryCtx.Provider>
  );
}

function EnquiryModal({ intent, program, onClose }: { intent: Intent; program: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const copy = COPY[intent];

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const node = ref.current;
    const focusables = () =>
      Array.from(
        node?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea,[tabindex]:not([tabindex="-1"])') ?? [],
      ).filter((el) => el.offsetParent !== null);
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab") return;
      const f = focusables();
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center" role="presentation">
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="enquiry-modal-title"
        className="relative z-10 max-h-[94dvh] w-full overflow-y-auto rounded-t-3xl bg-ivory p-6 shadow-soft sm:max-w-xl sm:rounded-3xl sm:p-8"
      >
        <button onClick={onClose} aria-label="Close enquiry form" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full border border-line bg-white text-ink transition hover:border-orange hover:text-crimson">
          <X size={20} />
        </button>
        <AdmissionsLabel year={university.admissionYear} />
        <h2 id="enquiry-modal-title" className="mt-2 pr-12 text-2xl font-bold tracking-tight sm:text-3xl">{copy.title}</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{copy.sub}</p>
        <div className="mt-6">
          {intent === "scholarship" ? (
            <ScholarshipForm idPrefix="modal-sch" defaultProgram={program} />
          ) : (
            <EnquiryForm idPrefix="modal-enq" intent={intent} defaultProgram={program} />
          )}
        </div>
      </div>
    </div>
  );
}
