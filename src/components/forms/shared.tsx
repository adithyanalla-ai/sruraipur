"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { consentText } from "@/config/forms";
import { hasWhatsApp } from "@/config/contact";
import { EVENTS } from "@/config/analytics";
import { track } from "@/lib/tracking";
import { whatsappUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";
import { useEnquiry } from "@/components/providers";

/** Hidden anti-bot field. Real visitors never see or fill it; filled submissions are discarded silently. */
export function Honeypot({ inputRef }: { inputRef: React.RefObject<HTMLInputElement | null> }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Company
        <input ref={inputRef} type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

export function ConsentField({ id, register, error }: { id: string; register: UseFormRegisterReturn; error?: string }) {
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-[13px] leading-[1.6] text-ink/75">
        <input
          id={id}
          type="checkbox"
          className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-line accent-[#C92026]"
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          aria-required="true"
          {...register}
        />
        <span>
          {consentText}{" "}
          <span className="whitespace-nowrap">
            Read our{" "}
            <Link href="/privacy" target="_blank" className="font-semibold text-crimson underline underline-offset-2">Privacy Policy</Link>.
          </span>
        </span>
      </label>
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-1.5 pl-8 text-[13px] font-medium text-crimson">
          {error}
        </p>
      )}
    </div>
  );
}

export function FormError({ message, program, section }: { message: string; program?: string; section: string }) {
  return (
    <div role="alert" className="flex gap-3 rounded-xl border border-crimson/30 bg-crimson/5 p-4 text-sm text-ink">
      <AlertCircle className="mt-0.5 shrink-0 text-crimson" size={18} aria-hidden="true" />
      <div>
        <p className="font-semibold">{message}</p>
        <p className="mt-0.5 text-[13px] text-muted">Your details are saved on this screen. Nothing has been lost.</p>
        {hasWhatsApp && (
          <a
            href={whatsappUrl(program)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track(EVENTS.whatsappClick, { section: `${section}-error`, course: program })}
            className="mt-1.5 inline-block font-semibold text-crimson underline underline-offset-2"
          >
            Message us on WhatsApp instead
          </a>
        )}
      </div>
    </div>
  );
}

export function SubmitButton({ busy, label }: { busy: boolean; label: string }) {
  return (
    <button type="submit" disabled={busy} aria-disabled={busy} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-70 sm:text-base">
      {busy ? (
        <>
          <Loader2 className="animate-spin" size={18} aria-hidden="true" /> Submitting…
        </>
      ) : (
        label
      )}
    </button>
  );
}

export function PrivacyNote({ children }: { children?: React.ReactNode }) {
  return (
    <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted">
      <ShieldCheck size={14} aria-hidden="true" className="shrink-0" /> {children ?? "Your details are used only for your admission enquiry."}
    </p>
  );
}

/** Shown only after the destination confirmed receipt. */
export function LeadSuccess({ program }: { program?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { close } = useEnquiry();
  useEffect(() => {
    ref.current?.focus();
  }, []);
  const p = program && program !== "Not sure yet" ? program : undefined;
  return (
    <div ref={ref} tabIndex={-1} role="status" aria-live="polite" className="py-4 text-center outline-none sm:py-8">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand text-white shadow-lift">
        <CheckCircle2 size={32} aria-hidden="true" />
      </span>
      <h3 className="mt-6 text-2xl font-extrabold tracking-tight sm:text-3xl">Thank you for your enquiry!</h3>
      <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-muted">
        Your admission enquiry has been received. Our admissions team will contact you regarding your selected program.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <a href="/#programs" onClick={close} className="btn-ghost">Explore additional programs</a>
        {hasWhatsApp && (
          <a
            href={whatsappUrl(p)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track(EVENTS.whatsappClick, { section: "form-success", course: p })}
            className="btn-ghost !border-[#25D366]/50 !text-[#128C4A]"
          >
            <WhatsAppIcon size={18} /> Contact admissions on WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
