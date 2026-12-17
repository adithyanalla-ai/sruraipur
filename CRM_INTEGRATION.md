# Website → CRM lead delivery

Canonical path (one path, no duplicates): **browser → this site's `/api/leads` (server) → CRM `/api/leads/website` + Formspree mirror**.
Both stores receive the same `submission_id`, and the CRM de-duplicates on it, so a retry or a second copy can never create a second lead.

Set on THIS (website) Vercel project, then redeploy:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_LEAD_DELIVERY` | `server` (routes forms through `/api/leads`; unset/`formspree` = old browser → Formspree only) |
| `CRM_LEAD_ENDPOINT` | `https://eject-sru.vercel.app/api/leads/website` |
| `CRM_LEAD_TOKEN` | same value as `WEBSITE_INGEST_TOKEN` on the CRM (server-only; never `NEXT_PUBLIC_`) |
| `LEAD_WEBHOOK_SECRET` | optional; if set, must equal `WEBSITE_WEBHOOK_SECRET` on the CRM (HMAC `x-sru-signature`) |
| `CRM_OUTBOX_URL` | the CRM Supabase project URL (outbox fallback) |
| `CRM_OUTBOX_ANON_KEY` | the public Supabase anon key (not the service-role key) |
| `CRM_OUTBOX_SECRET` | same value as the CRM Vault secret `website_outbox_secret` (server-only) |
| `NEXT_PUBLIC_FORMSPREE_ENDPOINT` | leave unset (default `https://formspree.io/f/xvkrrwbe` is kept) |
| `UPSTASH_REDIS_REST_URL` / `_TOKEN` | optional; shared rate-limit/duplicate store across serverless instances |

Success rule: the student sees "received" only when at least one durable store (CRM or Formspree) accepted the enquiry. If both fail they see an error
and their form data stays on screen. A partial failure logs `lead.partial_delivery` (submission id only, no personal data).

Outbox: if the CRM web app is unreachable (network/5xx/auth), the enquiry is queued in the CRM database with the same submission_id and consent text; the CRM retry job delivers it. A CRM 4xx validation rejection is not queued.

Rollback: set `NEXT_PUBLIC_LEAD_DELIVERY=formspree` and redeploy.
