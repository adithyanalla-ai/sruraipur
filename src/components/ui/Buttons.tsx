"use client";
import type { ReactNode } from "react";
import { hasWhatsApp } from "@/config/contact";
import { EVENTS } from "@/config/analytics";
import { track } from "@/lib/tracking";
import { whatsappUrl } from "@/lib/whatsapp";
import { useEnquiry, type Intent } from "@/components/providers";
import { WhatsAppIcon } from "./icons";

/** Opens the enquiry modal. Fires the right conversion-intent event when relevant. */
export function EnquireButton({
  children,
  intent = "enquiry",
  program,
  section,
  className = "btn-primary",
}: {
  children: ReactNode;
  intent?: Intent;
  program?: string;
  section: string;
  className?: string;
}) {
  const { open } = useEnquiry();
  return (
    <button type="button" className={className} onClick={() => open({ intent, program, section })}>
      {children}
    </button>
  );
}

/** WhatsApp CTA. Renders nothing when no approved WhatsApp number is configured. */
export function WhatsAppButton({
  children,
  section,
  className = "btn-ghost",
  program,
  icon = true,
}: {
  children: ReactNode;
  section: string;
  className?: string;
  program?: string;
  icon?: boolean;
}) {
  const { selectedProgram } = useEnquiry();
  if (!hasWhatsApp) return null;
  const p = program ?? selectedProgram;
  return (
    <a
      href={whatsappUrl(p)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => track(EVENTS.whatsappClick, { section, course: p })}
    >
      {icon && <WhatsAppIcon size={18} />}
      {children}
    </a>
  );
}
