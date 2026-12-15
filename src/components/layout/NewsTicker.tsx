"use client";
import { useState } from "react";
import { Megaphone, Pause, Play } from "lucide-react";
import type { Announcement } from "@/data/announcements";

/**
 * Slim SRU announcement strip. Pure CSS animation (no library). The list is rendered twice and translated by -50% for a seamless loop;
 * the second copy is hidden from assistive tech and the tab order. Pauses on hover, keyboard focus, touch-hold and via the control.
 * Reduced-motion users get a static, horizontally scrollable strip.
 */
export function NewsTicker({ items }: { items: Pick<Announcement, "id" | "title" | "href" | "category">[] }) {
  const [paused, setPaused] = useState(false);
  if (items.length === 0) return null;

  const chars = items.reduce((n, a) => n + a.title.length, 0);
  const duration = Math.max(30, Math.round(chars * 0.24)); // ≈ constant reading speed whatever the list length

  const copy = (hidden: boolean) =>
    items.map((a) => (
      <li key={(hidden ? "d-" : "") + a.id} className="flex shrink-0 items-center">
        <a
          href={a.href}
          tabIndex={hidden ? -1 : undefined}
          {...(a.href.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="ticker-link whitespace-nowrap px-3 text-[12px] font-medium text-white sm:text-[13px]"
        >
          {a.title}
        </a>
        <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-white/80" />
      </li>
    ));

  return (
    <div className="ticker bg-brand text-white" data-paused={paused || undefined} style={{ ["--ticker-duration" as string]: `${duration}s` }}>
      <div className="container-x flex h-[var(--ticker-h)] items-stretch">
        <div className="flex shrink-0 items-center gap-1.5 pr-3 text-[10px] font-bold uppercase tracking-[0.14em] sm:gap-2 sm:pr-4 sm:text-[11px]">
          <Megaphone size={14} aria-hidden="true" className="shrink-0" />
          <span>SRU Updates</span>
        </div>
        <div aria-hidden="true" className="my-1.5 w-px shrink-0 bg-white/35" />

        <div role="region" aria-label="SRU updates and announcements" className="ticker-viewport relative min-w-0 flex-1 overflow-hidden motion-reduce:overflow-x-auto">
          <div className="ticker-track flex h-full w-max">
            <ul className="flex h-full min-w-[100vw] shrink-0 items-center justify-around" aria-label="Announcements">
              {copy(false)}
            </ul>
            <ul className="ticker-dup flex h-full min-w-[100vw] shrink-0 items-center justify-around" aria-hidden="true">
              {copy(true)}
            </ul>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? "Resume announcements" : "Pause announcements"}
          className="ticker-control ml-1 grid w-8 shrink-0 place-items-center self-center rounded-full text-white hover:bg-white/15 sm:ml-2"
        >
          {paused ? <Play size={13} aria-hidden="true" fill="currentColor" /> : <Pause size={13} aria-hidden="true" fill="currentColor" />}
        </button>
      </div>
    </div>
  );
}
