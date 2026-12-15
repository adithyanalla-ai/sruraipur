/**
 * Placement data. Figures are university-reported and flagged `verified: false` until SRU confirms them.
 * Set `showUnverified` to false to hide every unverified figure site-wide until confirmation arrives.
 */
export const placementsConfig = {
  showUnverified: true,
  disclaimer:
    "Placement figures are university-reported and indicative of past batches only. They are not a guarantee of any individual student's outcome.",
};

export interface PlacementStat {
  value: string;
  label: string;
  note: string;
  verified: boolean;
}

export const placementStats: PlacementStat[] = [
  {
    value: "₹42 LPA",
    label: "Highest package",
    note: "University-reported, 2024 batch.",
    verified: false,
  },
  {
    value: "₹8.6 LPA",
    label: "Reported average package",
    note: "University-reported. Period and calculation basis to be confirmed before publication.",
    verified: false,
  },
  {
    value: "180+",
    label: "Recruiters",
    note: "University-reported.",
    verified: false,
  },
];

/**
 * Recruiter names from the supplied materials. Shown as plain text names.
 * To show an approved logo, drop the file in /public/recruiters and set `logo`, only after SRU confirms
 * permission and the recruiter relationship.
 */
export interface Recruiter {
  name: string;
  logo?: string;
}

export const recruiters: Recruiter[] = [
  { name: "Accenture" },
  { name: "Adani" },
  { name: "Airtel" },
  { name: "Capgemini" },
  { name: "Reliance" },
  { name: "Toyota" },
  { name: "Vedanta" },
  { name: "Dr. Reddy's" },
  { name: "UltraTech Cement" },
  { name: "John Deere" },
  { name: "Apollo Pharmacy" },
];

/** Only approved, real content. While these arrays are empty the sections are not rendered. */
export interface Testimonial {
  name: string;
  program: string;
  quote: string;
  photo?: string;
}
export const testimonials: Testimonial[] = [];

export interface SuccessStory {
  name: string;
  program: string;
  company: string;
  story: string;
  photo?: string;
}
export const successStories: SuccessStory[] = [];
