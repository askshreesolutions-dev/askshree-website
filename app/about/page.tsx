import type { Metadata } from "next"

import { ArrowLink } from "@/components/ds/button"
import { Frame } from "@/components/ds/frame"
import { Icon, LinkedInIcon } from "@/components/ds/icon"
import { Reveal, Stagger, StaggerItem } from "@/components/ds/motion"
import { Section, SectionHeading } from "@/components/ds/section"
import { Tag } from "@/components/ds/tag"
import { CtaBand } from "@/components/sections/cta-band"
import { TestimonialsSection } from "@/components/sections/testimonials"
import { about, site } from "@/lib/content"
import type { Founder } from "@/lib/content-types"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: about.meta.title,
  description: about.meta.description,
  alternates: { canonical: "/about" },
  openGraph: { title: about.meta.title, description: about.meta.description },
}

export default function AboutPage() {
  return (
    <>
      <Hero />
      <Philosophy />
      <Halves />

      <Section>
        <SectionHeading
          kicker={about.founders.kicker}
          title={about.founders.title}
          className="mb-14"
        />
        <div className="flex flex-col gap-16">
          {site.founders.map((founder, i) => (
            <FounderRow key={founder.id} founder={founder} flip={i % 2 === 1} />
          ))}
        </div>
      </Section>

      {/* The warmest audience for a careers page is someone who has just read
          about the people. */}
      <Section bordered={false} className="py-0">
        <Reveal className="flex flex-wrap items-center justify-between gap-6 border-t border-line pt-10">
          <p className="max-w-[46ch] text-[16.5px] leading-[1.7] text-ink-800">
            We are usually hiring for one or two of these roles. If you would
            rather work on this than read about it, the openings are here.
          </p>
          <ArrowLink href="/careers">See open roles</ArrowLink>
        </Reveal>
      </Section>

      <TestimonialsSection />

      <CtaBand
        kicker={about.thought.kicker}
        title={about.thought.title}
        body={about.thought.body}
        primaryCta={about.thought.cta}
        secondaryCta={{ label: "See our solutions", href: "/solutions" }}
        interest=""
      />
    </>
  )
}

function Hero() {
  const { hero, sheet } = about

  return (
    <section className="relative overflow-hidden border-b border-line">
      <div
        className="bp-grid absolute inset-0 [mask-image:radial-gradient(120%_90%_at_70%_8%,#000_0%,transparent_74%)] opacity-45"
        aria-hidden
      />

      <div className="shell relative">
        <div className="flex flex-wrap items-center gap-12 py-16 md:py-20">
          <div className="min-w-0 flex-[1_1_460px]">
            <Reveal className="mb-6 flex items-start gap-3">
              <span className="mt-[9px] h-px w-8 flex-none bg-steel" />
              <span className="kicker">{hero.eyebrow}</span>
            </Reveal>

            <Reveal delay={80}>
              <h1 className="mb-7 text-[clamp(2.3rem,4.8vw,3.8rem)] leading-[1] font-bold tracking-[-0.025em] text-steel-900">
                {hero.title}
                <span className="block text-steel-600">{hero.titleAccent}</span>
              </h1>
            </Reveal>

            {hero.body.map((para, i) => (
              <Reveal key={i} delay={160 + i * 60}>
                <p className="mb-4 max-w-[56ch] text-[16.5px] leading-[1.72] text-ink-800">
                  {para}
                </p>
              </Reveal>
            ))}
          </div>

          <div className="min-w-0 flex-[1_1_360px]">
            <Reveal delay={200}>
              <Frame className="bg-raised">
                <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-4">
                  <span className="font-heading text-[11px] tracking-[0.2em] text-steel-700 uppercase">
                    {sheet.title}
                  </span>
                  <span className="size-1.5 animate-pulse-dot rounded-full bg-steel" />
                </div>
                {sheet.rows.map((row) => (
                  <div
                    key={row.n}
                    className="flex gap-5 border-b border-line px-6 py-5 transition-colors duration-300 last:border-b-0 hover:bg-steel-100"
                  >
                    <span className="font-heading text-[12px] tracking-[0.18em] text-steel-500">
                      {row.n}
                    </span>
                    <div>
                      <h2 className="font-heading text-[17px] leading-snug font-semibold text-steel-900">
                        {row.title}
                      </h2>
                      <p className="mt-1 text-[13.5px] leading-relaxed text-ink-700">
                        {row.note}
                      </p>
                    </div>
                  </div>
                ))}
              </Frame>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}

function Philosophy() {
  const { philosophy } = about

  return (
    <Section ground="tint">
      <div className="flex flex-wrap gap-12">
        <div className="min-w-0 flex-[1_1_340px]">
          <Reveal>
            <span className="kicker">{philosophy.kicker}</span>
            <h2 className="mt-4 max-w-[16ch] text-[clamp(2rem,4vw,3rem)] leading-[1.02] font-bold tracking-[-0.022em] text-steel-900">
              {philosophy.title}
            </h2>
          </Reveal>
        </div>
        <div className="min-w-0 flex-[1_1_460px]">
          {philosophy.body.map((para, i) => (
            <Reveal key={i} delay={100 + i * 60}>
              <p className="mb-5 max-w-[58ch] text-[16.5px] leading-[1.72] text-ink-800">
                {para}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  )
}

function Halves() {
  const { halves } = about

  return (
    <Section>
      <SectionHeading
        kicker={halves.kicker}
        title={halves.title}
        className="mb-11"
      />

      <Stagger className="grid gap-6 md:grid-cols-2" gap={0.12}>
        {halves.columns.map((col) => (
          <StaggerItem key={col.title} className="h-full">
            <Frame hover className="flex h-full flex-col gap-6 p-8">
              <div className="flex items-center gap-3.5">
                <Icon name={col.icon} size={24} className="text-steel-600" />
                <h3 className="font-heading text-[25px] leading-tight font-semibold text-steel-900">
                  {col.title}
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {col.tags.map((tag) => (
                  <Tag key={tag}>{tag}</Tag>
                ))}
              </div>
            </Frame>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}

function FounderRow({ founder, flip }: { founder: Founder; flip: boolean }) {
  return (
    <Reveal>
      <article
        className={cn(
          "flex flex-wrap items-center gap-10",
          flip && "md:flex-row-reverse"
        )}
      >
        <div className="min-w-0 flex-[0_1_280px]">
          <Frame className="bp-marks-light flex aspect-square flex-col items-center justify-center gap-4 bg-steel-900">
            <span className="font-heading text-[74px] leading-none font-bold tracking-[0.04em] text-paper">
              {founder.initials}
            </span>
            <span className="font-heading text-[11.5px] tracking-[0.22em] text-steel-300 uppercase">
              {founder.role}
            </span>
          </Frame>
        </div>

        <div className="min-w-0 flex-[1_1_420px]">
          <h3 className="font-heading text-[clamp(2rem,3.4vw,2.6rem)] leading-none font-bold tracking-[-0.02em] text-steel-900">
            {founder.name}
          </h3>
          <p className="mt-2.5 font-heading text-[12px] tracking-[0.2em] text-steel-700 uppercase">
            {founder.role}
          </p>
          <p className="mt-5 max-w-[58ch] text-[16px] leading-[1.72] text-ink-800">
            {founder.bio}
          </p>
          <blockquote className="mt-6 border-l-2 border-steel-400 pl-5 font-heading text-[20px] leading-snug text-steel-800">
            “{founder.quote}”
          </blockquote>

          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
            <a
              href={founder.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="group/li inline-flex items-center gap-2.5 font-heading text-[12px] tracking-[0.16em] text-steel-700 uppercase transition-colors hover:text-steel-900"
            >
              <LinkedInIcon size={14} />
              LinkedIn
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-transform duration-250 ease-sheet group-hover/li:translate-x-1 group-hover/li:-translate-y-1"
                aria-hidden
              >
                <path d="M7 17 17 7M17 7h-7M17 7v7" />
              </svg>
            </a>
            <a
              href={`mailto:${founder.email}`}
              className="text-[14.5px] break-all text-ink-800 transition-colors hover:text-steel-700"
            >
              {founder.email}
            </a>
            <a
              href={founder.phoneHref}
              className="text-[14.5px] text-ink-800 transition-colors hover:text-steel-700"
            >
              {founder.phone}
            </a>
          </div>
        </div>
      </article>
    </Reveal>
  )
}
