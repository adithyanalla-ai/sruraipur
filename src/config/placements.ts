/**
 * Placement data. Figures are university-reported and flagged `verified: false` until SRU confirms them.
 * Set `showUnverified` to false to hide every unverified figure site-wide until confirmation arrives.
 */
export const placementsConfig = {
  showUnverified: true,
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
    note: "University-reported, 2024 batch. Outcomes vary.",
    verified: false,
  },
  {
    value: "180+",
    label: "Recruiters",
    note: "University-reported.",
    verified: false,
  },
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
