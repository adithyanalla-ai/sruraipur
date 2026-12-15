import { university } from "./university";

/** Marketing copy & flags that are not course data. */
export const marketing = {
  whatsappBaseMessage: `Hello, I am interested in admissions at ${university.name} for ${university.admissionYear}. Please share details about courses, fees, eligibility and scholarship opportunities.`,
  /** Shown beside the enquiry form. */
  formAssurances: [
    "Free admission guidance",
    "Callback from a real counsellor",
    "No spam. Used only for your enquiry",
  ],
};

export const advantages = [
  {
    id: "industry",
    title: "Industry-oriented learning",
    body: "Coursework shaped around what employers actually look for, so your degree speaks the language of the workplace.",
  },
  {
    id: "skills",
    title: "Practical skill development",
    body: "Learn by doing in labs and projects, not just by reading, so you graduate with things you can demonstrate.",
  },
  {
    id: "facilities",
    title: "Modern teaching facilities",
    body: "Smart classrooms, a central library and laboratories on a 65-acre campus designed for focused study.",
  },
  {
    id: "scholarships",
    title: "Merit-based scholarship opportunities",
    body: "Strong academic records may open financial support. Eligibility is confirmed by the university.",
  },
  {
    id: "placements",
    title: "Placement assistance",
    body: "Guidance, preparation and industry connections to help you move from classroom to career.",
  },
  {
    id: "mentorship",
    title: "Personalised mentorship",
    body: "Faculty guidance that looks at your goals, not just your marks, so you are never navigating alone.",
  },
  {
    id: "international",
    title: "International academic exposure",
    body: "A wider view of your field through global perspectives and academic exchange.",
  },
  {
    id: "innovation",
    title: "Innovation and incubation support",
    body: "Space and guidance to turn an idea into a prototype, and a prototype into something real.",
  },
];

export const innovationItems = [
  { title: "Expert mentorship", body: "Guidance from experienced faculty and industry-connected mentors." },
  { title: "Research opportunities", body: "Work on questions that matter, beyond the syllabus." },
  { title: "Innovation workspaces", body: "Dedicated space to build, test and iterate." },
  { title: "Entrepreneurship support", body: "Help to think like a founder, from first idea to first customer." },
  { title: "Maker spaces", body: "Hands-on tools to turn designs into working prototypes." },
  { title: "Patent support", body: "Guidance on protecting what you create." },
  { title: "Startup guidance", body: "Advice on shaping and launching your venture." },
];

export const parentPoints = [
  { title: "University recognition", body: "Ask us for the recognition and approval status that applies to your specific programme, so you hear it course by course." },
  { title: "Academic guidance", body: "Counsellors explain courses, eligibility and pathways in plain language." },
  { title: "Campus facilities", body: "A 65-acre residential campus with library, labs and sports." },
  { title: "Scholarship opportunities", body: "Merit-based options, with clear eligibility from the university." },
  { title: "Career development", body: "Placement assistance and industry connections." },
  { title: "Student support", body: "Mentorship and help from admission to graduation." },
  { title: "Admission transparency", body: "Ask about fees, eligibility and process. We answer directly or say we will confirm." },
];

export const processSteps = [
  { title: "Explore Your Program", body: "Discover courses aligned with your interests." },
  { title: "Speak With a Counsellor", body: "Get personalised guidance on eligibility, fees and available scholarships." },
  { title: "Submit Your Application", body: "Complete the official university application process." },
  { title: "Confirm Your Admission", body: "Complete verification and admission formalities according to university requirements." },
];

/** Optional authentic campus tour video (YouTube/Vimeo embed URL or direct .mp4). Leave empty to hide. */
export const campusTourVideo = {
  url: "",
  poster: "",
};
