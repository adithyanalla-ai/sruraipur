/**
 * Indian mobile number helpers. Pure functions (no imports) so they are shared by the browser, the server and the tests.
 * Accepts 10-digit mobiles starting 6-9, optionally prefixed with +91 / 91 / 0, with spaces, dashes or brackets.
 */
export const INDIAN_MOBILE = /^(?:\+?91|0)?[6-9]\d{9}$/;

const strip = (raw: string) => raw.replace(/[\s()-]/g, "");

export function isValidIndianMobile(raw: string): boolean {
  return INDIAN_MOBILE.test(strip(raw));
}

/** Returns the bare 10 digits, or "" if the number is not a valid Indian mobile. */
export function normaliseMobile(raw: string): string {
  const m = strip(raw).match(/^(?:\+?91|0)?([6-9]\d{9})$/);
  return m ? m[1] : "";
}

/** E.164 format used in lead payloads, e.g. +919876543210. Returns "" for invalid input. */
export function toE164India(raw: string): string {
  const n = normaliseMobile(raw);
  return n ? `+91${n}` : "";
}
