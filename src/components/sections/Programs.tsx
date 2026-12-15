"use client";
import { useId, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Search, ChevronDown } from "lucide-react";
import { courses, courseCategories, type Course, type CourseCategory } from "@/config/courses";
import { useEnquiry } from "@/components/providers";
import { SectionHead, Reveal } from "@/components/ui/Reveal";

type Filter = "All" | CourseCategory;

function CourseCard({ c }: { c: Course }) {
  const { open, selectProgram } = useEnquiry();
  const [expanded, setExpanded] = useState(false);
  const reduce = useReducedMotion();
  const panelId = useId();

  return (
    <motion.article
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduce ? undefined : { opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.35 }}
      className={`group flex flex-col rounded-3xl border bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-soft ${expanded ? "border-orange/60 shadow-soft" : "border-line"}`}
    >
      <div className="flex items-center justify-between gap-3 text-[11px] font-semibold uppercase tracking-[0.14em]">
        <span className="text-crimson">{c.category}</span>
        <span className="rounded-full bg-ivory px-2.5 py-1 text-muted">{c.level}</span>
      </div>
      <h3 className="mt-5 text-[2rem] font-extrabold leading-none tracking-tight">{c.name}</h3>
      <p className="mt-1.5 text-sm font-semibold text-muted">{c.fullName}</p>
      <p className="mt-4 text-[15px] leading-relaxed text-muted">{c.description}</p>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={panelId}
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="overflow-hidden"
          >
            <dl className="mt-5 space-y-3 border-t border-line pt-5 text-sm">
              <div>
                <dt className="font-semibold text-ink">Duration</dt>
                <dd className="text-muted">{c.duration ?? "Confirmed by your counsellor"}</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Eligibility</dt>
                <dd className="text-muted">{c.eligibility ?? "Confirmed by your counsellor for the current admission cycle"}</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Fees & scholarships</dt>
                <dd className="text-muted">Share your details and a counsellor will walk you through them.</dd>
              </div>
            </dl>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => {
            if (!expanded) selectProgram(c.name, "programs");
            setExpanded((v) => !v);
          }}
          className="btn-ghost !min-h-[44px] !px-4 !text-[14px]"
        >
          Explore Program
          <ChevronDown size={16} aria-hidden="true" className={`transition ${expanded ? "rotate-180" : ""}`} />
        </button>
        <button type="button" onClick={() => open({ program: c.name, section: "programs" })} className="btn-primary !min-h-[44px] !px-4 !text-[14px]">
          Enquire Now <ArrowUpRight size={16} aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}

export function Programs() {
  const [filter, setFilter] = useState<Filter>("All");
  const [q, setQ] = useState("");
  const { open } = useEnquiry();

  const filters: Filter[] = ["All", ...courseCategories];
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return courses.filter(
      (c) =>
        (filter === "All" || c.category === filter) &&
        (!s || [c.name, c.fullName, c.category, c.description, c.level].some((x) => x.toLowerCase().includes(s))),
    );
  }, [filter, q]);

  return (
    <section id="programs" aria-labelledby="programs-title" className="section-y bg-white">
      <div className="container-x">
        <SectionHead
          id="programs-title"
          label="FIND YOUR PATH"
          lines={["Different Dreams.", <span key="2" className="gradient-text">One Destination.</span>]}
          sub="Explore academic opportunities designed around your interests and career ambitions."
        />

        <Reveal className="mt-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Filter programs by category" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {filters.map((f) => (
              <button
                key={f}
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2.5 text-[13px] font-semibold transition ${
                  filter === f ? "border-transparent bg-ink text-white" : "border-line bg-ivory text-ink hover:border-orange hover:text-crimson"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:max-w-xs">
            <label htmlFor="course-search" className="sr-only">Search programs</label>
            <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input id="course-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search B.Tech, BCA, Pharmacy…" className="field !pl-11" />
          </div>
        </Reveal>

        <div role="tabpanel" aria-live="polite" className="mt-8">
          <p className="sr-only">{list.length} programs shown</p>
          {list.length > 0 ? (
            <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {list.map((c) => (
                  <CourseCard key={c.id} c={c} />
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="rounded-3xl border border-dashed border-line bg-ivory p-10 text-center">
              <p className="text-lg font-bold">
                {filter === "Other Academic Programs" && !q
                  ? "More faculties and programmes are being added from verified university data."
                  : "No program matches your search."}
              </p>
              <p className="mx-auto mt-2 max-w-md text-muted">Ask an admission counsellor for the complete and current list of programmes.</p>
              <button className="btn-primary mt-6" onClick={() => open({ intent: "counselling", section: "programs-empty" })}>
                Talk to a Counsellor
              </button>
            </div>
          )}
        </div>

        <p className="mt-8 text-sm text-muted">
          Duration, eligibility and fees are confirmed by a counsellor for the current admission cycle, so you always get up-to-date information.
        </p>
      </div>
    </section>
  );
}
