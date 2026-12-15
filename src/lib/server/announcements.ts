import "server-only";
import { z } from "zod";
import { announcements, announcementCategories, selectVisible, type Announcement } from "@/data/announcements";

/**
 * Optional external news feed.
 *
 * Only active when SRU_NEWS_FEED_URL points at an https JSON endpoint that the university (or its CMS) has authorised for this use.
 * Expected shape: either an array, or { items: [...] }, of objects matching `Announcement` (see src/data/announcements.ts).
 * Nothing is scraped. If the variable is unset, or the feed is unreachable / invalid / slow, the approved local list is used.
 */
const feedItem = z.object({
  id: z.string().min(1).max(80),
  title: z.string().min(3).max(160),
  category: z.enum(announcementCategories),
  href: z.string().max(500),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}/).transform((s) => s.slice(0, 10)),
  expiresAt: z.string().regex(/^\d{4}-\d{2}-\d{2}/).transform((s) => s.slice(0, 10)).optional(),
  active: z.boolean(),
  priority: z.number().int().min(0).max(1000),
  sourceUrl: z.string().url().startsWith("https://"),
  verification: z.enum(["pending", "approved", "rejected"]),
});
const feedSchema = z.union([z.array(feedItem), z.object({ items: z.array(feedItem) }).transform((o) => o.items)]);

async function fetchFeed(): Promise<Announcement[] | null> {
  const url = process.env.SRU_NEWS_FEED_URL;
  if (!url || !url.startsWith("https://")) return null;
  try {
    const headers: Record<string, string> = { Accept: "application/json" };
    if (process.env.SRU_NEWS_FEED_TOKEN) headers.Authorization = `Bearer ${process.env.SRU_NEWS_FEED_TOKEN}`;
    const res = await fetch(url, { headers, next: { revalidate: 900 }, signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const parsed = feedSchema.safeParse(await res.json());
    return parsed.success ? parsed.data : null;
  } catch {
    return null; // fall back silently: a news feed outage must never break the page
  }
}

/** Approved, in-date announcements: feed items (if configured and valid) first by priority, plus the local approved list. */
export async function getAnnouncements(now: Date = new Date()): Promise<Announcement[]> {
  const feed = await fetchFeed();
  const merged = feed ? [...feed, ...announcements.filter((a) => !feed.some((f) => f.id === a.id))] : announcements;
  return selectVisible(merged, now);
}
