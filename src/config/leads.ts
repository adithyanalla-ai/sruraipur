/**
 * Lead delivery configuration.
 *
 * Every enquiry form submits ONLY to this site's own server API (/api/leads), which delivers it to the SRU Admissions CRM
 * (primary and only destination) and, if the CRM web app is unreachable, to the CRM database outbox for automatic recovery.
 * No third-party form service is used and nothing is sent from the browser to any other host.
 */
export const leadConfig = {
  /** Humans need longer than this to fill a form; faster submissions are treated as bots. */
  minFillMs: 2500,
  timeoutMs: 20000,
  /** An identical submission (same mobile + programme + enquiry type) re-sent inside this short window is an accidental double click and is acknowledged
   *  without re-sending. A genuine later enquiry always goes through and the CRM records it as a repeat enquiry on the same student. */
  duplicateWindowMs: 2 * 60 * 1000,
};
