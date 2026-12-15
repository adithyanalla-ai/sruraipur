import logoSizes from "./recruiter-logos.generated.json";

/**
 * Recruiter logo wall configuration. The wall renders from this array only – add, remove or reorder entries here.
 *
 * `source` / `approval` are INTERNAL records (never rendered). Logos are used on the basis of the supplied assets; SRU must confirm
 * each recruiter relationship and the right to display each logo before publication, then set `approval.status` to "confirmed".
 * `scale` (default 1) nudges a logo's optical size so wordmarks and compact emblems carry equal visual weight.
 */
export interface RecruiterLogo {
  id: string;
  name: string;
  /** Local file under /public/images/recruiters */
  file: string;
  alt: string;
  order: number;
  scale?: number;
  source: string;
  approval: { status: "pending-confirmation" | "confirmed"; note: string };
}

type Seed = Omit<RecruiterLogo, "order" | "source" | "approval" | "alt"> & { alt?: string; scale?: number };
const SOURCE = "Supplied by SRU admissions team (Placement Companies archive); recruiter list as reported by the university.";
const PENDING = { status: "pending-confirmation", note: "Confirm recruiter relationship and logo usage permission with SRU before launch." } as const;

const seeds: Seed[] = [
  { id: "accenture", name: "Accenture", file: "accenture.webp", scale: 0.95 },
  { id: "adani", name: "Adani", file: "adani.webp", scale: 0.9 },
  { id: "airtel", name: "Airtel", file: "airtel.svg", scale: 1 },
  { id: "capgemini", name: "Capgemini", file: "capgemini.webp", scale: 1 },
  { id: "reliance-industries", name: "Reliance Industries", file: "reliance-industries.webp", scale: 1 },
  { id: "toyota", name: "Toyota", file: "toyota.webp", scale: 1 },
  { id: "vedanta", name: "Vedanta", file: "vedanta.webp", scale: 1.1 },
  { id: "dr-reddys", name: "Dr. Reddy’s Laboratories", file: "dr-reddys.webp", scale: 1 },
  { id: "ultratech-cement", name: "UltraTech Cement", file: "ultratech-cement.webp", scale: 0.95 },
  { id: "john-deere", name: "John Deere", file: "john-deere.webp", scale: 1 },
  { id: "apollo-pharmacy", name: "Apollo Pharmacy", file: "apollo-pharmacy.webp", scale: 1.1 },
];

export const recruiterLogos: (RecruiterLogo & { src: string; width: number; height: number })[] = seeds
  .map((s, i) => {
    const dim = (logoSizes as Record<string, { width: number; height: number }>)[s.file];
    return {
      ...s,
      order: (i + 1) * 10,
      alt: s.alt ?? `${s.name} logo`,
      source: SOURCE,
      approval: PENDING,
      src: `/images/recruiters/${s.file}`,
      width: dim.width,
      height: dim.height,
    };
  })
  .sort((a, b) => a.order - b.order);
