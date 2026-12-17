# Website → CRM lead delivery (CRM only)

Single path: **browser → this site's `/api/leads` (server) → CRM `/api/leads/website`**, with the CRM database outbox as automatic recovery. Formspree is no longer used.

Set on THIS (website) Vercel project, then redeploy:

| Variable | Value |
|---|---|
| `CRM_LEAD_ENDPOINT` | `https://eject-sru.vercel.app/api/leads/website` |
| `CRM_LEAD_TOKEN` | same value as `WEBSITE_INGEST_TOKEN` on the CRM (server-only; never `NEXT_PUBLIC_`) |
| `CRM_OUTBOX_URL` | the CRM Supabase project URL (outbox recovery) |
| `CRM_OUTBOX_ANON_KEY` | the public Supabase anon key (not the service-role key) |
| `CRM_OUTBOX_SECRET` | same value as the CRM Vault secret `website_outbox_secret` (server-only) |
| `LEAD_WEBHOOK_SECRET` | optional; if set, must equal `WEBSITE_WEBHOOK_SECRET` on the CRM |
| `LEAD_DUPLICATE_WINDOW_SECONDS` | optional, default `120` (accidental double-submit window; `0` disables) |
| `UPSTASH_REDIS_REST_URL` / `_TOKEN` | optional; shared rate-limit/duplicate store across serverless instances |

**Remove** (now ignored): `NEXT_PUBLIC_FORMSPREE_ENDPOINT`, `NEXT_PUBLIC_LEAD_DELIVERY`.

Success rule: the student sees "received" only when the CRM accepted the enquiry **or** the CRM database outbox durably queued it. If neither did, they see an error and their details stay on screen.
Outbox: queued with the same submission_id, consent text and version; the CRM retry job ingests it until it succeeds. A CRM 4xx validation rejection is not queued.

Check: `GET /api/leads` → `{"acceptingLeads":true,"deliveryChannels":1,"outbox":true,…}`.
