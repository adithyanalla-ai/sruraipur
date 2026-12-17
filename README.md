# SRU Admissions 2027: landing page

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind 3 · Framer Motion · React Hook Form + Zod · Lucide.
Montserrat is self-hosted via `@fontsource-variable/montserrat` (no Google Fonts request).

## Run
```bash
npm install
cp .env.example .env.local      # fill in what you have
npm run dev                     # http://localhost:3000
npm run build && npm start      # production check
npm run check:assets            # what is still missing
```
For local lead testing set `LEAD_FILE_SINK=true` (writes `.data/leads.jsonl`; ignored on Vercel).

## What you MUST supply before launch
Nothing is invented. Missing items either hide or fall back cleanly.

| Item | Where | If missing |
|---|---|---|
| Original SRU emblem | `public/brand/sru-emblem.svg/.png/.webp` | Neutral temporary "SRU" ring. **Not the real emblem; replace before launch** |
| Hero campus photo | `public/campus/hero.jpg` | Abstract arch artwork |
| Gallery photos | `public/campus/{campus,library,classrooms,labs,sports,activities,cultural,transport,hostel}.jpg` | Typographic tiles (hostel hidden until confirmed + photo) |
| Innovation photo | `public/innovation/innovation.jpg` | Hidden |
| Student photo (optional) | `public/campus/students.jpg` | Hidden |
| WhatsApp number | `NEXT_PUBLIC_WHATSAPP_NUMBER` | **All WhatsApp buttons disappear** |
| Phone / email / social | env vars | Footer rows hidden |
| Application URL | `NEXT_PUBLIC_APPLICATION_URL` | "Apply" links hidden |
| Lead delivery | Sheets / webhook / Resend | **Form refuses with a clear message; never fakes success** |
| Operator name | `NEXT_PUBLIC_OPERATOR_NAME` | No partner disclosure (set it if you are an agency) |

Photos are detected at build time, so redeploy after adding them.

## Content: edit only `src/config/`
`university.ts` (identity, stats) · `courses.ts` (add verified duration/eligibility per course and they appear) · `placements.ts` (figures flagged `verified:false`; set `showUnverified:false` to hide until SRU confirms; recruiter logos only after approval) · `recognition.ts` (empty = strip hidden) · `faqs.ts` · `marketing.ts` · `contact.ts` · `analytics.ts` · `forms.ts` (consent wording/version).
Testimonials and success stories render only when arrays in `placements.ts` are non-empty.

## Lead pipeline (`/api/leads`)
Zod validation (shared with the browser, Indian mobile rules) → same-origin check → rate limit (6/10 min, 20/h per IP) → honeypot + minimum fill time → duplicate handling (idempotency per submission id; an identical enquiry with a *new* id inside a short window — default 120 s, `LEAD_DUPLICATE_WINDOW_SECONDS`, 0 = off — is absorbed as an accidental double click; any later enquiry goes through and the CRM attaches it to the same student as a repeat enquiry) → delivery. A lead is "accepted" only if **at least one** of Google Sheets / `LEAD_WEBHOOK_URLS` / Resend email confirms. Otherwise the student sees an error plus a WhatsApp fallback. AI-calling webhook and WhatsApp Cloud API template run after storage and never block the student.
Webhooks are HMAC-signed (`x-sru-signature: sha256=…` with `LEAD_WEBHOOK_SECRET`). Stored fields: lead ID, details, course, qualification, city/state, source, campaign, all five UTMs, gclid/fbclid, timestamp, consent status + text + version.
**Production:** add Upstash Redis (`UPSTASH_*`). Without it, duplicate detection and rate limits are per serverless instance only.
Inbound ad leads: `/api/webhooks/meta-leads` and `/api/webhooks/google-leads` reuse the same pipeline and stay disabled until their env vars are set. **They are untested against live Meta/Google accounts**; verify with each platform's test tool.
Counsellor dashboards/CRMs plug in through the webhook (Zoho, LeadSquared, HubSpot, n8n, etc.). No dashboard UI is included.

## Tracking
Nothing loads until the visitor clicks Accept. Only IDs you set are loaded (GTM, or GA4 / Ads, Meta Pixel, Clarity). Events: `landing_page_view`, `course_selection`, `enquiry_form_started`, `generate_lead`, `whatsapp_click`, `counselling_request`, `scholarship_enquiry`, `brochure_request`, `application_link_click`.
The conversion fires **only on `/thank-you`**, once per lead ID, never for duplicates or direct visits. Only non-personal params (course, section, lead ID) are sent. Meta CAPI (`META_CAPI_TOKEN`) sends a server-side `Lead` with the same `event_id` for dedup and no personal data.

## Deploy (GitHub → Vercel)
Push to GitHub, import in Vercel (framework auto-detected, `vercel.json` included), add the env vars, deploy. Set `NEXT_PUBLIC_SITE_URL` to the final domain (used for canonical, sitemap, OG).

## Before go-live checklist
- [ ] Real emblem and photos added; `npm run check:assets` is all ✔
- [ ] SRU confirms stats, ₹42 LPA / ₹8.6 LPA (period + basis), recruiter list and logo permissions
- [ ] Course duration/eligibility supplied; recognitions added per programme
- [ ] WhatsApp number, phone, email approved by SRU
- [ ] Lead sink configured and a real test lead received; Upstash added
- [ ] Privacy Policy / Terms reviewed by counsel (they are sensible drafts, not legal advice)
- [ ] Operator disclosure set if run by an agency
- [ ] Facebook/Instagram test events seen in Events Manager (Pixel + CAPI dedup)

## SRU announcements ticker

The strip above the navigation is driven entirely by `src/data/announcements.ts` — edit that file (no component changes needed).

- Each entry has `id`, `title`, `category`, `href` (in-page anchor like `/#programs` or an `https://` URL), `publishedAt`, optional `expiresAt`, `active`, `priority`, `sourceUrl`, `verification`.
- Only entries that are `active`, `verification: "approved"`, already published and not expired are shown, highest `priority` first (admissions wins ties). The page is regenerated hourly (`revalidate = 3600`), so expiry takes effect without a deploy.
- The six initial entries are general campaign information taken from this website's own content (`sourceUrl: "internal"`). Replace or supplement them with real news/events only once the university has confirmed them; keep unconfirmed items at `verification: "pending"`. Never invent events, deadlines, results or placement claims.
- **Optional feed:** set `SRU_NEWS_FEED_URL` (https JSON, array or `{ items: [] }` of the same shape; optional `SRU_NEWS_FEED_TOKEN` bearer token) to merge items from an authorised official feed/CMS. Responses are validated, cached for 15 minutes, time-limited, and any failure silently falls back to the local list. Nothing is scraped; with the variable unset no feed is contacted.

Per-image "illustrative" overlays have been removed; authenticity stays in `src/config/assets.ts` and one concise note ("Selected visuals are illustrative representations.") appears under the gallery and placement visuals, plus the footer disclaimer.

## Tests

`tests/e2e/site.test.mjs` (forms with Formspree intercepted, navigation, gallery, responsive sweep) and `tests/e2e/ticker.test.mjs` (ticker, header offsets, labels). Both need Playwright and a running production build: `BASE_URL=http://localhost:3100 node tests/e2e/<file>`. `npm run lint` runs the TypeScript check (no ESLint config in this repo).


## Formspree backup copy: status, recovery and the browser fallback

Every enquiry goes to the CRM (primary) and Formspree (independent secondary copy) with the **same `submission_id`**. Formspree's answer is judged honestly:

| Result | Meaning | What happens |
| --- | --- | --- |
| `DELIVERED` | 2xx and the body does not report errors | Reported to the CRM. |
| `FAILED` | 4xx/5xx or a 2xx whose body says not-ok | One re-attempt on a definite 5xx/429, reported to the CRM, retried by the CRM job, and the browser sends the backup copy itself (same id) and acknowledges via `/api/leads/mirror-ack`. |
| `AMBIGUOUS` | timeout / network drop | **Never re-sent automatically** (Formspree may already hold it). Reported to the CRM; an administrator can resend after checking Formspree (including Spam). |

A Formspree problem never fails a student's submission while the CRM (or the CRM database outbox) has it. Only a fixed vocabulary (class, HTTP status) is reported or logged — never names, phone numbers, e-mails, response bodies or tokens. The server request now carries `Origin`, `Referer`, a User-Agent and the same `_subject` the browser sent; the `_gotcha` honeypot is unchanged.

Tests: `npx tsx --conditions=react-server tests/pipeline/pipeline.test.mts` (stand-in Formspree/CRM/outbox) and the server-mode browser check `tests/e2e/server-mode.test.mjs`.
