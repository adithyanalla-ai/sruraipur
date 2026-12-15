/**
 * University identity. Edit here – no component hardcodes these values.
 * Anything not provided in the supplied brief is left empty or null on purpose.
 */
export const university = {
  name: "Shri Rawatpura Sarkar University",
  shortName: "SRU",
  nameLines: ["SHRI RAWATPURA", "SARKAR UNIVERSITY"] as const,
  city: "Raipur",
  state: "Chhattisgarh",
  country: "India",
  locationLabel: "Raipur, Chhattisgarh",
  website: "https://sruraipur.ac.in/",
  admissionYear: 2027,
  tagline: "Your Ambition. Our Commitment.",
  /** Street address is not in the supplied materials – add the approved address here to show it in the footer & schema. */
  address: null as null | {
    street: string;
    locality: string;
    postalCode: string;
  },
} as const;

export const site = {
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  title: "Admissions Open 2027 | SRU Raipur | Shri Rawatpura Sarkar University",
  description:
    "Admissions open 2027. Explore academic programs, scholarship opportunities, campus life and placement assistance at Shri Rawatpura Sarkar University, Raipur. Request admission guidance for 2027.",
  keywords: [
    "Shri Rawatpura Sarkar University",
    "SRU Raipur Admissions",
    "University Admissions 2027",
    "Admissions Open 2027",
    "Private University in Raipur",
    "Engineering Admissions in Raipur",
    "B.Tech Admissions",
    "Pharmacy Admissions",
    "BCA and MCA Admissions",
    "University Scholarships",
  ],
};

/**
 * Operator disclosure. If this page is run by an agency / authorised partner rather than
 * the university itself, set NEXT_PUBLIC_OPERATOR_NAME and the footer discloses it.
 */
export const operator = {
  name: process.env.NEXT_PUBLIC_OPERATOR_NAME || "",
  relationship:
    process.env.NEXT_PUBLIC_OPERATOR_RELATIONSHIP ||
    "authorised admissions marketing partner of Shri Rawatpura Sarkar University",
  privacyEmail: process.env.NEXT_PUBLIC_PRIVACY_CONTACT_EMAIL || "",
};

/** Statistics from the brief – university-reported, to be confirmed by SRU before go-live. */
export const trustStats = [
  { value: 100, suffix: "+", label: "Academic Programs" },
  { value: 65, suffix: "", label: "Acre Residential Campus" },
  { value: 8500, suffix: "+", label: "Students Enrolled" },
  { value: 25000, suffix: "+", label: "Alumni Worldwide" },
  { value: 180, suffix: "+", label: "Recruiters" },
];

export const statsSourceNote =
  "University-reported figures. Subject to confirmation by the university before publication.";
