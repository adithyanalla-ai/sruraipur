"use client";
import { useId, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronDown, Search } from "lucide-react";
import { courses, courseCategories, categoryBlurb, type Course, type CourseCategory } from "@/config/courses";
import { courseImages } from "@/config/assets";
import { useEnquiry } from "@/components/providers";
import { SectionHead, Reveal } from "@/components/ui/Reveal";
import { Photo } from "@/components/ui/Media";
import { track } from "@/lib/tracking";
import { EVENTS } from "@/config/analytics";

type Filter = "All" | CourseCategory;

/** One card per academic category. Programmes inside are selectable, so "Enquire Now" pre-fills the exact programme. */
function CategoryCard({ category, items, index }: { category: Exclude<CourseCategory, "Other Academic Programs">; items: Course[]; index: number }) {
  const { open, selectProgram } = useEnquiry();
  const reduce = useReducedMotion();
  const panelId = useId();
  const [expanded, setExpanded] = useState(false);
  const [pickId, setPickId] = useState(items[0].id);
  const pick = items.find((c) => c.id === pickId) ?? items[0]; // stays valid when search narrows the list
  const image = courseImages[category];

  return (
    <motion.article
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? undefined : { opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.5, delay: reduce ? 0 : (index % 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className={`group flex flex-col overflow-hidden rounded-[20px] border bg-white transition duration-300 hover:-translate-y-1 hover:shadow-soft ${expanded ? "border-orange/60 shadow-soft" : "border-line"}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#FFF1DC]">
        <div className="absolute inset-0 transition duration-700 ease-out group-hover:scale-[1.05]">
          <Photo image={image} sizes="(min-width:1024px) 384px, (min-width:640px) 46vw, 92vw" />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-crimson">Academic category</p>
        <h3 className="mt-2 text-xl font-extrabold leading-tight tracking-tight sm:text-[1.4rem]">{category}</h3>
        <p className="mt-2.5 text-[14.5px] leading-relaxed text-muted">{categoryBlurb[category]}</p>

        <div className="mt-4">
          <p id={`${panelId}-label`} className="text-xs font-semibold text-ink">Available programs</p>
          <div role="group" aria-labelledby={`${panelId}-label`} className="mt-2 flex flex-wrap gap-2">
            {items.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={pick.id === c.id}
                onClick={() => setPickId(c.id)}
                className={`min-h-[36px] rounded-full border px-3.5 text-[13px] font-semibold transition ${
                  pick.id === c.id ? "border-transparent bg-ink text-white" : "border-line bg-ivory text-ink hover:border-orange hover:text-crimson"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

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
              <dl className="mt-4 space-y-2.5 border-t border-line pt-4 text-sm">
                <div>
                  <dt className="font-semibold text-ink">{pick.name} · {pick.fullName}</dt>
                  <dd className="mt-0.5 text-muted">{pick.description}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-ink">Duration &amp; eligibility</dt>
                  <dd className="text-muted">{[pick.duration, pick.eligibility].filter(Boolean).join(" · ") || "Confirmed by your counsellor for the current admission cycle."}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-ink">Fees &amp; scholarships</dt>
                  <dd className="text-muted">Share your details and a counsellor will walk you through them.</dd>
                </div>
              </dl>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={panelId}
            onClick={() => {
              if (!expanded) {
                selectProgram(pick.name, "programs");
                track(EVENTS.viewProgram, { course: pick.name, section: "programs" });
              }
              setExpanded((v) => !v);
            }}
            className="btn-ghost !min-h-[44px] !px-4 !text-[14px]"
          >
            Explore Program
            <ChevronDown size={16} aria-hidden="true" className={`transition ${expanded ? "rotate-180" : ""}`} />
          </button>
          <button type="button" onClick={() => open({ program: pick.name, intent: "course", section: "programs" })} className="btn-primary !min-h-[44px] !px-4 !text-[14px]">
            Enquire Now <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function Programs() {
  const [filter, setFilter] = useState<Filter>("All");
  const [q, setQ] = useState("");
  const { open } = useEnquiry();

  const filters: Filter[] = ["All", ...courseCategories];
  const groups = useMemo(() => {
    const s = q.trim().toLowerCase();
    return courseCategories
      .filter((cat): cat is Exclude<CourseCategory, "Other Academic Programs"> => cat in courseImages)
      .map((cat) => {
        const inCat = courses.filter((c) => c.category === cat);
        const catMatches = !s || cat.toLowerCase().includes(s);
        const items = inCat.filter((c) => !s || catMatches || [c.name, c.fullName, c.description, c.level].some((x) => x.toLowerCase().includes(s)));
        return { cat, items: catMatches ? inCat : items };
      })
      .filter((g) => g.items.length > 0 && (filter === "All" || g.cat === filter));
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

        <Reveal className="mt-8 flex flex-col gap-4 sm:mt-10 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Filter programs by category" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-full border px-4 text-[13px] font-semibold transition ${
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

        <div aria-live="polite" className="mt-7 sm:mt-8">
          <p className="sr-only">{groups.length} program categories shown</p>
          {groups.length > 0 ? (
            <motion.div layout className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {groups.map((g, i) => (
                  <CategoryCard key={g.cat} category={g.cat} items={g.items} index={i} />
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="rounded-[20px] border border-dashed border-line bg-ivory p-8 text-center sm:p-10">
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

        <p className="mt-7 text-sm text-muted">
          Duration, eligibility and fees are confirmed by a counsellor for the current admission cycle, so you always get up-to-date information.
        </p>
      </div>
    </section>
  );
}
