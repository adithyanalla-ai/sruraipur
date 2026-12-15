/**
 * Centrally managed SRU announcements (news ticker).
 *
 * HOW TO UPDATE (no component changes needed):
 *  - Add, edit, deactivate or expire entries in `announcements` below, or
 *  - configure an authorised feed (see src/lib/server/announcements.ts, env SRU_NEWS_FEED_URL).
 *
 * Only entries that are `active`, `verification: "approved"`, already published and not expired are shown.
 * Never publish an event, deadline, result, placement achievement or exam notice that the university has not confirmed:
 * add it with `verification: "pending"` until the admissions office signs it off, and give it a `sourceUrl`.
 */

export const announcementCategories = [
  "Admissions",
  "Campus News",
  "Events",
  "Placements",
  "Scholarships",
  "Academic Updates",
  "Important Notices",
] as const;
export type AnnouncementCategory = (typeof announcementCategories)[number];

/** pending = drafted, not yet confirmed  |  approved = confirmed accurate by the university  |  rejected = never shown */
export type VerificationStatus = "pending" | "approved" | "rejected";

export interface Announcement {
  id: string;
  title: string;
  category: AnnouncementCategory;
  /** In-page anchor ("/#programs") or an https:// URL (official SRU page / news article). */
  href: string;
  /** ISO date (YYYY-MM-DD). Not shown before this date. */
  publishedAt: string;
  /** ISO date. Not shown after the end of this day. */
  expiresAt?: string;
  active: boolean;
  /** Higher = earlier in the ticker. */
  priority: number;
  /** Official page that confirms the announcement. "internal" = general campaign information drawn from this website's own content. */
  sourceUrl: string;
  verification: VerificationStatus;
}

export const announcements: Announcement[] = [
  {
    id: "admissions-open-2027",
    title: "Admissions Open 2027 — Explore Your Future at SRU",
    category: "Admissions",
    href: "/#enquire",
    publishedAt: "2026-12-01",
    active: true,
    priority: 100,
    sourceUrl: "internal",
    verification: "approved",
  },
  {
    id: "academic-programs",
    title: "Explore 100+ Academic Programs Across Multiple Disciplines",
    category: "Academic Updates",
    href: "/#programs",
    publishedAt: "2026-12-01",
    active: true,
    priority: 90,
    sourceUrl: "internal",
    verification: "approved",
  },
  {
    id: "merit-scholarships",
    title: "Merit-Based Scholarship Opportunities — Enquire Now",
    category: "Scholarships",
    href: "/#scholarships",
    publishedAt: "2026-12-01",
    active: true,
    priority: 80,
    sourceUrl: "internal",
    verification: "approved",
  },
  {
    id: "residential-campus",
    title: "Discover Our 65-Acre Residential Campus in Raipur",
    category: "Campus News",
    href: "/#campus",
    publishedAt: "2026-12-01",
    active: true,
    priority: 70,
    sourceUrl: "internal",
    verification: "approved",
  },
  {
    id: "admission-guidance",
    title: "Get Personalised Admission Guidance on Courses, Fees & Eligibility",
    category: "Admissions",
    href: "/#enquiry-form",
    publishedAt: "2026-12-01",
    active: true,
    priority: 60,
    sourceUrl: "internal",
    verification: "approved",
  },
  {
    id: "career-development",
    title: "Explore Placement Assistance and Career Development Opportunities",
    category: "Placements",
    href: "/#placements",
    publishedAt: "2026-12-01",
    active: true,
    priority: 50,
    sourceUrl: "internal",
    verification: "approved",
  },
];

/** Pure filter + ordering rule, shared by the static list and any external feed. Admissions items win ties during the campaign. */
export function selectVisible(list: Announcement[], now: Date = new Date(), limit = 12): Announcement[] {
  const today = now.toISOString().slice(0, 10);
  return list
    .filter((a) => a.active && a.verification === "approved")
    .filter((a) => a.publishedAt <= today)
    .filter((a) => !a.expiresAt || a.expiresAt >= today)
    .filter((a) => a.title.trim().length > 0 && (a.href.startsWith("/#") || /^https:\/\//.test(a.href)))
    .sort((a, b) => b.priority - a.priority || Number(b.category === "Admissions") - Number(a.category === "Admissions") || b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, limit);
}
