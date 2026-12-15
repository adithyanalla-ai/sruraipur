"use client";
import { SectionHead, Reveal } from "@/components/ui/Reveal";
import { Photo } from "@/components/ui/Media";
import { EnquireButton } from "@/components/ui/Buttons";
import { images } from "@/config/assets";
import { innovationItems } from "@/config/marketing";

export function Innovation() {
  return (
    <section id="innovation" aria-labelledby="innov-title" className="section-y bg-white">
      <div className="container-x grid items-center gap-9 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <Reveal className="order-2 lg:order-1">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[32px] shadow-soft lg:aspect-[5/4]">
            <Photo image={images.innovation} sizes="(min-width:1024px) 600px, 92vw" />
          </div>
        </Reveal>

        <div className="order-1 lg:order-2">
          <SectionHead
            id="innov-title"
            label="BUILD WHAT COMES NEXT"
            lines={["Big Ideas", <span key="2" className="gradient-text">Begin Here.</span>]}
            sub="Learning that goes beyond textbooks and examinations, with the mentorship and space to build something of your own."
          />
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
            {innovationItems.slice(0, 6).map((it, i) => (
              <Reveal as="li" key={it.title} delay={i * 0.04} className="border-t border-line py-4">
                <h3 className="text-[16px] font-bold tracking-tight">{it.title}</h3>
                <p className="mt-1 text-[14px] leading-relaxed text-muted">{it.body}</p>
              </Reveal>
            ))}
          </ul>
          <p className="mt-2 text-xs leading-relaxed text-muted">Availability of specific labs, workspaces and support services varies by programme and is confirmed by the university.</p>
          <Reveal className="mt-6">
            <EnquireButton section="innovation">Talk to a Counsellor About Innovation</EnquireButton>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
