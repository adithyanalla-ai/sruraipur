"use client";
export interface Attribution {
  source?: string;
  campaign?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  gclid?: string;
  fbclid?: string;
  landingPath?: string;
  referrer?: string;
}

const KEY = "sru_attr_v1";
const PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"] as const;

/** Captures UTM / click-id params on first landing and keeps them for the session (first-touch). */
export function captureAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  let stored: Attribution = {};
  try {
    stored = JSON.parse(sessionStorage.getItem(KEY) || "{}");
  } catch {}
  const sp = new URLSearchParams(window.location.search);
  const fresh: Record<string, string> = {};
  for (const p of PARAMS) {
    const v = sp.get(p);
    if (v) fresh[p] = v.slice(0, 200);
  }
  const hasFresh = Object.keys(fresh).length > 0;
  if (!stored.landingPath || hasFresh) {
    stored = {
      ...stored,
      ...fresh,
      landingPath: window.location.pathname,
      referrer: stored.referrer ?? (document.referrer ? new URL(document.referrer).host : ""),
    };
    sessionStorage.setItem(KEY, JSON.stringify(stored));
  }
  return stored;
}

export function getAttribution(): Attribution {
  const a = captureAttribution();
  return {
    ...a,
    source: a.utm_source || (a.referrer ? a.referrer : "direct"),
    campaign: a.utm_campaign || "",
  };
}

export function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  return document.cookie.split("; ").find((c) => c.startsWith(name + "="))?.split("=")[1];
}
