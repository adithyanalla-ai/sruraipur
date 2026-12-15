import manifest from "./asset-manifest.generated.json";

/**
 * Central image configuration. Components never hardcode paths, alt text or authenticity labels.
 *
 * To replace an illustrative image with a verified SRU photograph:
 *   1. Run `node scripts/optimize-images.mjs <dir>` with a file of the same key (or overwrite the .webp in public/images).
 *   2. Change `authenticity` below to "verified". The "Illustrative image" label disappears automatically.
 * No component or layout needs to change.
 *
 * `authenticity`:
 *   "illustrative" – supplied conceptual / AI-generated imagery. It is labelled on the page and must not be presented as a real SRU
 *                    facility, event, student, staff member, recipient or placed graduate.
 *   "verified"     – an authentic SRU photograph approved for publication.
 *   "brand"        – brand artwork / emblem (not a photograph).
 */
export type Authenticity = "illustrative" | "verified" | "brand";

type Key = keyof typeof manifest;

export interface ImageAsset {
  key: Key;
  src: string;
  width: number;
  height: number;
  blurDataURL?: string;
  alt: string;
  /** Short caption used on gallery tiles and in the lightbox. */
  label: string;
  /** CSS object-position for controlled cropping. */
  position: string;
  authenticity: Authenticity;
}

function asset(key: Key, meta: { alt: string; label: string; position?: string; authenticity?: Authenticity }): ImageAsset {
  const m = manifest[key] as { src: string; width: number; height: number; blurDataURL?: string };
  return {
    key,
    src: m.src,
    width: m.width,
    height: m.height,
    blurDataURL: m.blurDataURL,
    alt: meta.alt,
    label: meta.label,
    position: meta.position ?? "50% 50%",
    authenticity: meta.authenticity ?? "illustrative",
  };
}

export const images = {
  logo: asset("sru-logo", {
    alt: "Shri Rawatpura Sarkar University emblem",
    label: "SRU emblem",
    authenticity: "brand",
  }),
  hero: asset("hero-campus", {
    alt: "Illustration of a modern, colourful university academic building with landscaped grounds",
    label: "Campus",
    position: "28% 55%",
  }),

  studentAspiration: asset("student-aspiration", {
    alt: "Illustrative portrait of a smiling student holding books and wearing a backpack",
    label: "Student aspiration",
    position: "50% 20%",
  }),
  admissionCounselling: asset("admission-counselling", {
    alt: "Illustration of an admission counsellor explaining a university brochure to a student",
    label: "Admission counselling",
    position: "50% 40%",
  }),
  scholarshipStudent: asset("scholarship-student", {
    alt: "Illustrative portrait of a confident student holding books",
    label: "Scholarship aspirations",
    position: "50% 20%",
  }),
  parentConfidence: asset("parent-confidence", {
    alt: "Illustration of a student and her parents reading a university brochure together",
    label: "Families deciding together",
    position: "50% 40%",
  }),
  graduation: asset("graduation-achievement", {
    alt: "Illustration of graduates in saffron stoles holding their degree certificates",
    label: "Graduation and achievement",
    position: "50% 35%",
  }),

  careerMentorship: asset("career-mentorship", {
    alt: "Illustration of a mentor guiding two students around a laptop",
    label: "Career readiness and mentorship",
    position: "50% 40%",
  }),
  placementDrive: asset("placement-drive", {
    alt: "Illustration of a recruitment interview between a candidate and two interviewers",
    label: "Placement assistance",
    position: "50% 45%",
  }),
  innovation: asset("innovation-project", {
    alt: "Illustration of students building an electronics prototype together",
    label: "Innovation and entrepreneurship",
    position: "50% 40%",
  }),

  cta: asset("brand-cta-background", {
    alt: "",
    label: "Brand background",
    position: "78% 50%",
    authenticity: "brand",
  }),
} as const;

/** Programme-category photographs, keyed by the course category names in `courses.ts`. */
export const courseImages = {
  "Engineering & Technology": asset("course-engineering", {
    alt: "Illustration of engineering students assembling a small robotic vehicle in a workshop",
    label: "Engineering & Technology",
    position: "50% 55%",
  }),
  "Computer Applications": asset("course-computer-applications", {
    alt: "Illustration of two students working on code at a computer",
    label: "Computer Applications",
    position: "55% 40%",
  }),
  Pharmacy: asset("course-pharmacy", {
    alt: "Illustration of pharmacy students working with laboratory glassware",
    label: "Pharmacy",
    position: "40% 45%",
  }),
  Education: asset("course-education", {
    alt: "Illustration of a teacher addressing a classroom of students",
    label: "Education & Teaching",
    position: "40% 35%",
  }),
  Optometry: asset("course-optometry", {
    alt: "Illustration of optometry students examining a patient with a slit lamp",
    label: "Optometry",
    position: "60% 40%",
  }),
  "Yoga & Wellness": asset("course-yoga", {
    alt: "Illustration of students practising yoga on mats in a green outdoor space",
    label: "Yoga & Wellness",
    position: "55% 50%",
  }),
} as const;

/** The eight campus gallery images, in bento order. `tile` controls the desktop grid footprint. */
export const campusGallery = [
  { id: "architecture", tile: "col-span-2 row-span-2 lg:col-start-1 lg:row-start-1", image: asset("campus-architecture", { alt: "Illustration of a campus academic building with landscaped front garden", label: "Campus architecture", position: "50% 50%" }) },
  { id: "library", tile: "lg:col-start-3 lg:row-start-1", image: asset("campus-library", { alt: "Illustration of students reading in a library aisle", label: "Central library", position: "50% 40%" }) },
  { id: "classroom", tile: "lg:col-start-3 lg:row-start-2", image: asset("campus-classroom", { alt: "Illustration of students attending a lecture in a classroom", label: "Smart classrooms", position: "40% 35%" }) },
  { id: "research", tile: "lg:col-start-4 lg:row-start-1 lg:row-span-2", image: asset("campus-research", { alt: "Illustration of a student using a microscope in a research laboratory", label: "Research laboratories", position: "40% 45%" }) },
  { id: "hostel", tile: "", image: asset("campus-hostel", { alt: "Illustration of a hostel room with beds, study desk and wardrobe", label: "Hostel accommodation", position: "50% 55%" }) },
  { id: "sports", tile: "", image: asset("campus-sports", { alt: "Illustration of students playing kabaddi in an indoor sports hall", label: "Sports activities", position: "60% 45%" }) },
  { id: "cultural", tile: "", image: asset("campus-cultural", { alt: "Illustration of students performing a classical dance on a decorated stage", label: "Cultural celebrations", position: "50% 40%" }) },
  { id: "student-life", tile: "col-span-2 lg:col-span-1", image: asset("campus-student-life", { alt: "Illustration of four students walking and talking along a bright campus corridor", label: "Everyday student life", position: "50% 40%" }) },
] as const;

export const ILLUSTRATIVE_LABEL = "Illustrative image";
export const ILLUSTRATIVE_NOTE =
  "Images on this page are illustrative and do not depict actual SRU students, staff, facilities or events unless marked as verified.";

export const hasIllustrativeImages = [
  ...Object.values(images),
  ...Object.values(courseImages),
  ...campusGallery.map((g) => g.image),
].some((i) => i.authenticity === "illustrative");
