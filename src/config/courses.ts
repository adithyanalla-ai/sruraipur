/**
 * Course catalogue. Only the programmes named in the supplied university materials are listed.
 *
 * `duration` and `eligibility` are intentionally null until SRU supplies verified values.
 * The card UI hides unverified fields and tells the student to ask a counsellor.
 * To add a programme: append an object here. Nothing else needs changing.
 */
export type CourseCategory =
  | "Engineering & Technology"
  | "Computer Applications"
  | "Pharmacy"
  | "Education"
  | "Optometry"
  | "Yoga & Wellness"
  | "Other Academic Programs";

export const courseCategories: CourseCategory[] = [
  "Engineering & Technology",
  "Computer Applications",
  "Pharmacy",
  "Education",
  "Optometry",
  "Yoga & Wellness",
  "Other Academic Programs",
];

export interface Course {
  id: string;
  name: string;
  fullName: string;
  level: "Undergraduate" | "Postgraduate" | "Diploma";
  category: CourseCategory;
  description: string;
  duration: string | null;
  eligibility: string | null;
}

export const courses: Course[] = [
  {
    id: "btech",
    name: "B.Tech",
    fullName: "Bachelor of Technology",
    level: "Undergraduate",
    category: "Engineering & Technology",
    description: "An undergraduate engineering degree built around practical, industry-oriented learning.",
    duration: null,
    eligibility: null,
  },
  {
    id: "mtech",
    name: "M.Tech",
    fullName: "Master of Technology",
    level: "Postgraduate",
    category: "Engineering & Technology",
    description: "Advanced postgraduate study in engineering for deeper specialisation and research.",
    duration: null,
    eligibility: null,
  },
  {
    id: "bca",
    name: "BCA",
    fullName: "Bachelor of Computer Applications",
    level: "Undergraduate",
    category: "Computer Applications",
    description: "A foundation in computing, programming and software for careers in technology.",
    duration: null,
    eligibility: null,
  },
  {
    id: "mca",
    name: "MCA",
    fullName: "Master of Computer Applications",
    level: "Postgraduate",
    category: "Computer Applications",
    description: "Postgraduate study in advanced computing and application development.",
    duration: null,
    eligibility: null,
  },
  {
    id: "bpharm",
    name: "B.Pharm",
    fullName: "Bachelor of Pharmacy",
    level: "Undergraduate",
    category: "Pharmacy",
    description: "An undergraduate pathway into pharmaceutical sciences and healthcare.",
    duration: null,
    eligibility: null,
  },
  {
    id: "dpharm",
    name: "D.Pharm",
    fullName: "Diploma in Pharmacy",
    level: "Diploma",
    category: "Pharmacy",
    description: "A diploma programme introducing the essentials of pharmacy practice.",
    duration: null,
    eligibility: null,
  },
  {
    id: "boptom",
    name: "B.Optom",
    fullName: "Bachelor of Optometry",
    level: "Undergraduate",
    category: "Optometry",
    description: "An undergraduate programme in vision care and eye-health sciences.",
    duration: null,
    eligibility: null,
  },
  {
    id: "moptom",
    name: "M.Optom",
    fullName: "Master of Optometry",
    level: "Postgraduate",
    category: "Optometry",
    description: "Postgraduate specialisation in optometry and clinical vision science.",
    duration: null,
    eligibility: null,
  },
  {
    id: "bed",
    name: "B.Ed",
    fullName: "Bachelor of Education",
    level: "Undergraduate",
    category: "Education",
    description: "A professional teacher-education programme for aspiring educators.",
    duration: null,
    eligibility: null,
  },
  {
    id: "mpes",
    name: "M.P.E.S.",
    fullName: "Master of Physical Education and Sports",
    level: "Postgraduate",
    category: "Education",
    description: "Postgraduate study in physical education, sports and coaching.",
    duration: null,
    eligibility: null,
  },
  {
    id: "yoga-ug",
    name: "Yoga (UG)",
    fullName: "Yoga-related Undergraduate Programmes",
    level: "Undergraduate",
    category: "Yoga & Wellness",
    description: "Undergraduate study in yoga and wellness. Ask a counsellor for the exact programme titles.",
    duration: null,
    eligibility: null,
  },
  {
    id: "yoga-pg",
    name: "Yoga (PG)",
    fullName: "Yoga-related Postgraduate Programmes",
    level: "Postgraduate",
    category: "Yoga & Wellness",
    description: "Postgraduate study in yoga and wellness. Ask a counsellor for the exact programme titles.",
    duration: null,
    eligibility: null,
  },
];

export const programOptions = [...courses.map((c) => c.name), "Not sure yet"];
