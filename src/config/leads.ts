/**
 * Lead delivery configuration.
 *
 * Formspree is the ACTIVE destination for every website enquiry form. The endpoint is public by design (it is
 * visible in the browser on any Formspree-backed form), so it is safe to ship as a default. Override per
 * environment with NEXT_PUBLIC_FORMSPREE_ENDPOINT (e.g. a separate project for preview deployments).
 *
 * NEXT_PUBLIC_LEAD_DELIVERY=server routes submissions through /api/leads instead (the optional server pipeline,
 * which can fan out to Formspree and, later, the SRU Admissions CRM with a shared submission_id). Leave it unset
 * to keep the default browser → Formspree flow.
 */
export const leadConfig = {
  formspreeEndpoint: process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT || "https://formspree.io/f/xvkrrwbe",
  delivery: (process.env.NEXT_PUBLIC_LEAD_DELIVERY === "server" ? "server" : "formspree") as "formspree" | "server",
  /** Humans need longer than this to fill a form; faster submissions are treated as bots. */
  minFillMs: 2500,
  timeoutMs: 20000,
  /** Identical submissions (same mobile + programme + enquiry type) inside this window are acknowledged without re-sending. */
  duplicateWindowMs: 10 * 60 * 1000,
};
