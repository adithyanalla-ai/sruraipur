import "server-only";

/**
 * Tiny key-value layer used for duplicate detection and rate limiting.
 * - With UPSTASH_REDIS_REST_URL/TOKEN set it is shared across all serverless instances (recommended).
 * - Without it, an in-memory Map is used. That works for a single process but resets on cold starts
 *   and is NOT shared between Vercel instances, so duplicate protection is best-effort only.
 */
const URL_ = process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
export const sharedStoreEnabled = Boolean(URL_ && TOKEN);

type Entry = { v: string; exp: number };
const g = globalThis as unknown as { __sruKv?: Map<string, Entry> };
const mem = (g.__sruKv ??= new Map<string, Entry>());

function sweep() {
  if (mem.size < 2000) return;
  const now = Date.now();
  for (const [k, e] of mem) if (e.exp < now) mem.delete(k);
}

async function upstash(cmd: (string | number)[]): Promise<unknown> {
  const res = await fetch(URL_!, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Upstash ${res.status}`);
  const j = (await res.json()) as { result: unknown };
  return j.result;
}

/** Sets key if absent. Returns null when it was set, or the existing value if it already existed. */
export async function setIfAbsent(key: string, value: string, ttlSec: number): Promise<string | null> {
  if (sharedStoreEnabled) {
    const r = await upstash(["SET", key, value, "NX", "EX", ttlSec]);
    if (r === "OK") return null;
    return ((await upstash(["GET", key])) as string | null) ?? value;
  }
  sweep();
  const now = Date.now();
  const e = mem.get(key);
  if (e && e.exp > now) return e.v;
  mem.set(key, { v: value, exp: now + ttlSec * 1000 });
  return null;
}

export async function del(key: string): Promise<void> {
  if (sharedStoreEnabled) {
    await upstash(["DEL", key]);
    return;
  }
  mem.delete(key);
}

/** Increments a counter that expires after ttlSec from first hit. Returns the new count. */
export async function hit(key: string, ttlSec: number): Promise<number> {
  if (sharedStoreEnabled) {
    const n = (await upstash(["INCR", key])) as number;
    if (n === 1) await upstash(["EXPIRE", key, ttlSec]);
    return n;
  }
  sweep();
  const now = Date.now();
  const e = mem.get(key);
  if (!e || e.exp < now) {
    mem.set(key, { v: "1", exp: now + ttlSec * 1000 });
    return 1;
  }
  const n = parseInt(e.v, 10) + 1;
  e.v = String(n);
  return n;
}
