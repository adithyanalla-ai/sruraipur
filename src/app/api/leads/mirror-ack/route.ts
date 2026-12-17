import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { del, setIfAbsent } from "@/lib/server/kv";
import { rateLimit } from "@/lib/server/pipeline";
import { reportMirror } from "@/lib/server/mirror";

/**
 * The browser fallback acknowledges the outcome of its own Formspree copy. It is only honoured when the SERVER first saw a definite Formspree failure for that
 * exact submission (a single-use, 15-minute flag), so it cannot be used to mark arbitrary submissions or to hide failures. The CRM token stays on the server.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (b: unknown, status = 200) => NextResponse.json(b, { status, headers: { "Cache-Control": "no-store" } });
const schema = z.object({ submission_id: z.string().regex(/^[A-Za-z0-9_-]{8,100}$/), status: z.enum(["delivered", "failed", "ambiguous"]) }).strict();

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
      const site = process.env.NEXT_PUBLIC_SITE_URL;
      if (new URL(origin).host !== host && !(site && new URL(site).host === new URL(origin).host)) return json({ ok: false }, 403);
    } catch { return json({ ok: false }, 403); }
  }
  const ip = (req.headers.get("x-forwarded-for")?.split(",")[0] || req.headers.get("x-real-ip") || "0.0.0.0").trim();
  if (!(await rateLimit(ip, "mirror-ack"))) return json({ ok: false }, 429);
  if (Number(req.headers.get("content-length") || 0) > 500) return json({ ok: false }, 413);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ ok: false }, 422);
  const { submission_id, status } = parsed.data;
  // Consume the flag: setIfAbsent returns null when the key did not exist (nothing to acknowledge).
  const flag = await setIfAbsent(`mf:${submission_id}`, "ack", 900).catch(() => null);
  if (flag === null) { await del(`mf:${submission_id}`).catch(() => undefined); return json({ ok: true, ignored: true }); }
  await del(`mf:${submission_id}`).catch(() => undefined);
  await reportMirror(submission_id, { status: status === "delivered" ? "DELIVERED" : status === "failed" ? "FAILED" : "AMBIGUOUS", errorClass: status === "delivered" ? undefined : "browser_fallback", at: new Date().toISOString() }, "browser");
  return json({ ok: true });
}
