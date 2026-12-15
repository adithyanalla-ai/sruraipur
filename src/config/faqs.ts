/**
 * FAQs. Where exact details were not supplied by SRU, the answer routes the student to a counsellor
 * instead of inventing fees, eligibility or hostel specifics.
 */
export interface Faq {
  q: string;
  a: string;
  cta?: "enquire" | "counselling" | "scholarship";
}

export const faqs: Faq[] = [
  {
    q: "What courses are available at SRU?",
    a: "Programmes referenced in the university's materials include B.Tech, M.Tech, BCA, MCA, B.Pharm, D.Pharm, B.Optom, M.Optom, B.Ed, M.P.E.S. and yoga-related undergraduate and postgraduate programmes. Use the course explorer above, or speak with a counsellor for the complete current list.",
    cta: "enquire",
  },
  {
    q: "What are the eligibility requirements?",
    a: "Eligibility differs by programme. To avoid giving you outdated information, our counsellors confirm the exact criteria for the course you are considering.",
    cta: "counselling",
  },
  {
    q: "How can I apply for admissions?",
    a: "Start by sharing your details through the enquiry form. A counsellor will guide you through the official university application process and the verification and admission formalities.",
    cta: "enquire",
  },
  {
    q: "What is the fee structure?",
    a: "Fees depend on the programme and category. Request admission guidance and a counsellor will share the current fee details for the course you choose.",
    cta: "enquire",
  },
  {
    q: "Are scholarships available?",
    a: "Merit-based scholarship opportunities are available. Eligibility and amounts are subject to university policies and are confirmed by the university, so no percentage is promised here. Submit a scholarship enquiry to find out what may apply to you.",
    cta: "scholarship",
  },
  {
    q: "Does SRU provide placement assistance?",
    a: "Yes, the university provides placement assistance and reports industry connections. Outcomes vary by programme, batch and student, and no individual placement is guaranteed.",
  },
  {
    q: "Are hostel facilities available?",
    a: "The university describes a 65-acre residential campus. For hostel availability, room types and charges for your course, please ask an admission counsellor.",
    cta: "enquire",
  },
  {
    q: "Can students from other states apply?",
    a: "Students from different states are welcome to enquire. A counsellor will confirm any state-specific requirements for the programme you want.",
    cta: "enquire",
  },
  {
    q: "How can I contact an admission counsellor?",
    a: "Use the enquiry form to request a call, or message the admissions team on WhatsApp where available. You can also schedule a counselling call, and parents are welcome to join.",
    cta: "counselling",
  },
];
