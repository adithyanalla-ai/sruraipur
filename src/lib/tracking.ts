"use client";
import { analytics, EVENTS, type EventName } from "@/config/analytics";

/**
 * Central tracking. Rules enforced here:
 *  1. Nothing is sent until the visitor has accepted analytics (consent).
 *  2. Only an allow-list of non-personal parameters is ever forwarded. No name, phone, city etc.
 *  3. "once" events are de-duplicated per browser session via a key.
 */
const CONSENT_KEY = "sru_consent_v1";

export type Consent = "granted" | "denied" | "unset";

export function getConsent(): Consent {
  if (typeof window === "undefined") return "unset";
  const v = localStorage.getItem(CONSENT_KEY);
  return v === "granted" || v === "denied" ? v : "unset";
}

export function setConsent(v: "granted" | "denied") {
  localStorage.setItem(CONSENT_KEY, v);
  window.dispatchEvent(new CustomEvent("sru:consent", { detail: v }));
}

type Params = {
  course?: string;
  section?: string;
  intent?: string;
  lead_id?: string;
  event_id?: string;
  value?: number;
};
const ALLOWED: (keyof Params)[] = ["course", "section", "intent", "lead_id", "event_id", "value"];

function clean(p: Params = {}) {
  const out: Record<string, string | number> = {};
  for (const k of ALLOWED) if (p[k] !== undefined && p[k] !== "") out[k] = p[k] as string | number;
  return out;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...a: unknown[]) => void;
    fbq?: (...a: unknown[]) => void;
    clarity?: (...a: unknown[]) => void;
  }
}

const META_STANDARD: Partial<Record<EventName, string>> = {
  [EVENTS.pageView]: "PageView",
  [EVENTS.leadSuccess]: "Lead",
  [EVENTS.courseSelect]: "ViewContent",
  [EVENTS.formStart]: "InitiateCheckout",
  [EVENTS.whatsappClick]: "Contact",
};

const memoryOnce = new Set<string>();

/** Fire an event. `onceKey` makes it fire at most once per session for that key. */
export function track(name: EventName, params?: Params, onceKey?: string) {
  if (typeof window === "undefined") return;
  if (getConsent() !== "granted") return;
  if (onceKey) {
    const k = `sru_once_${name}_${onceKey}`;
    if (memoryOnce.has(k)) return;
    try {
      if (sessionStorage.getItem(k)) return;
      sessionStorage.setItem(k, "1");
    } catch {}
    memoryOnce.add(k);
  }
  const p = clean(params);
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: name, ...p });

  if (!analytics.gtmId && analytics.ga4Id && window.gtag) window.gtag("event", name, p);

  if (analytics.googleAdsId && analytics.googleAdsLeadLabel && name === EVENTS.leadSuccess && window.gtag) {
    window.gtag("event", "conversion", {
      send_to: `${analytics.googleAdsId}/${analytics.googleAdsLeadLabel}`,
      transaction_id: p.lead_id,
    });
  }

  if (analytics.metaPixelId && window.fbq) {
    const std = META_STANDARD[name];
    const opts = p.event_id ? { eventID: String(p.event_id) } : undefined;
    if (std === "PageView") return; // PageView fired by the pixel bootstrap itself
    if (std) window.fbq("track", std, { content_name: p.course }, opts);
    else window.fbq("trackCustom", name, p, opts);
  }

  if (analytics.clarityId && window.clarity) window.clarity("event", name);
}
