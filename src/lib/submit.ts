"use client";
import { getAttribution, readCookie } from "./attribution";
import { getConsent } from "./tracking";
import { consentText, consentVersion } from "@/config/forms";
import type { LeadType } from "./schemas";

export type SubmitResult =
  | { ok: true; leadId: string; duplicate: boolean; eventId: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string>; code?: string };

export const LEAD_STORE_KEY = "sru_lead_v1";

export interface StoredLead {
  leadId: string;
  eventId: string;
  type: LeadType;
  name: string;
  program: string;
  duplicate: boolean;
}

export async function submitLead(
  type: LeadType,
  fields: Record<string, string | boolean | undefined>,
  startedAt: number,
  hp = "",
): Promise<SubmitResult> {
  const eventId = (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`).slice(0, 40);
  const tracking = getConsent() === "granted";
  const body = {
    type,
    fields: Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined)),
    attribution: getAttribution(),
    consentText,
    consentVersion,
    hp,
    startedAt,
    eventId,
    trackingConsent: tracking,
    fbp: tracking ? readCookie("_fbp") : undefined,
    fbc: tracking ? readCookie("_fbc") : undefined,
  };

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 25000);
  try {
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctl.signal,
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      leadId?: string;
      duplicate?: boolean;
      message?: string;
      fieldErrors?: Record<string, string>;
      code?: string;
    };
    if (res.ok && data.ok && data.leadId) {
      const stored: StoredLead = {
        leadId: data.leadId,
        eventId,
        type,
        name: String(fields.fullName || ""),
        program: String(fields.program || ""),
        duplicate: Boolean(data.duplicate),
      };
      try {
        sessionStorage.setItem(LEAD_STORE_KEY, JSON.stringify(stored));
      } catch {}
      return { ok: true, leadId: data.leadId, duplicate: Boolean(data.duplicate), eventId };
    }
    return {
      ok: false,
      message: data.message || "Something went wrong. Please try again.",
      fieldErrors: data.fieldErrors,
      code: data.code,
    };
  } catch (e) {
    const aborted = (e as Error).name === "AbortError";
    return {
      ok: false,
      message: aborted
        ? "The request took too long. Please check your connection and try again."
        : "We could not reach the server. Please check your internet connection and try again.",
    };
  } finally {
    clearTimeout(timer);
  }
}
