import type { Metadata } from "next"

import { ArrowLink, Button } from "@/components/ds/button"
import { Frame } from "@/components/ds/frame"
import { Icon } from "@/components/ds/icon"
import {
  Magnetic,
  Reveal,
  Stagger,
  StaggerItem,
  WordReveal,
} from "@/components/ds/motion"
import { Section, SectionHeading } from "@/components/ds/section"
import { EnquiryDialog } from "@/components/sections/enquiry-dialog"
import { FounderCards } from "@/components/sections/founder-cards"
import { GoldenSpiralSolutions } from "@/components/sections/golden-spiral"
import { IndustryTicker } from "@/components/sections/industry-ticker"
import { TestimonialsSection } from "@/components/sections/testimonials"
import { GrowthChartMount } from "@/components/three/growth-chart-mount"
import { contact, home, site, solutions } from "@/lib/content"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: { absolute: `${site.name} · ${home.meta.title}` },
  description: home.meta.description,
  alternates: { canonical: "/" },
  openGraph: { title: home.meta.title, description: home.meta.description },
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <IndustryTicker label={home.ticker.label} />
      <GoldenSpiralSolutions content={solutions} />
      <WhyUs />
      <Ecosystem />
      <Quote />
      <Founders />
      <TestimonialsSection />
      <ContactTeaser />
    </>
  )
}

function Hero() {
  const { hero } = home

  return (
    <section className="relative overflow-hidden border-b border-line">
      {/* Drafting grid, faded away from the headline so the copy stays clean. */}
      <div
        className="bp-grid absolute inset-0 [mask-image:radial-gradient(120%_90%_at_72%_10%,#000_0%,transparent_72%)] opacity-50"
        aria-hidden
      />

      <div className="shell relative">
        <div className="flex flex-wrap items-center gap-10 py-16 md:py-20">
          <div className="min-w-0 flex-[1_1_440px]">
            <Reveal className="mb-6 flex items-start gap-3">
              <span className="mt-[9px] h-px w-8 flex-none bg-steel" />
              <span className="kicker">{hero.eyebrow}</span>
            </Reveal>

            <h1 className="mb-6 text-[clamp(2.5rem,5.4vw,4.4rem)] leading-[0.98] font-bold tracking-[-0.025em] text-steel-900">
              <WordReveal text={hero.title} as="span" className="block" />
              <WordReveal
                text={hero.titleAccent}
                as="span"
                className="block text-steel-600"
                delay={0.22}
              />
            </h1>

            <Reveal delay={180}>
              <p className="mb-8 max-w-[52ch] text-[18px] leading-[1.68] text-ink-800">
                {hero.body}
              </p>
            </Reveal>

            <Reveal delay={260} className="mb-10 flex flex-wrap gap-3.5">
              <Magnetic>
                <EnquiryDialog
                  content={contact}
                  label={hero.primaryCta.label}
                  size="lg"
                />
              </Magnetic>
              <Button
                href={hero.secondaryCta.href}
                size="lg"
                variant="secondary"
              >
                {hero.secondaryCta.label}
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Button>
            </Reveal>

            <Stagger className="flex flex-wrap gap-x-8 gap-y-2.5" delay={0.34}>
              {hero.proofPoints.map((point) => (
                <StaggerItem
                  key={point}
                  className="flex items-center gap-2.5 text-[13.5px] tracking-[0.02em] text-ink-700"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-steel-600"
                    aria-hidden
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  {point}
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          {/* The 3D figure sits straight on the sheet, unlabelled and unframed. */}
          <div className="relative min-w-0 flex-[1_1_440px]">
            <GrowthChartMount className="aspect-[1.05/1] min-h-[380px] w-full sm:min-h-[460px] lg:min-h-[540px]" />
          </div>
        </div>
      </div>
    </section>
  )
}

function WhyUs() {
  const { why } = home

  return (
    <Section ground="gradient">
      <SectionHeading
        kicker={why.kicker}
        title={why.title}
        intro={why.intro}
        className="mb-13"
      />

      {/* Five cards over a six-column grid: three across, then two halves -
          so the last row fills instead of leaving a hole. */}
      <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
        {why.items.map((item, i) => (
          <StaggerItem
            key={item.title}
            className={cn("h-full", i < 3 ? "lg:col-span-2" : "lg:col-span-3")}
          >
            <Frame
              hover
              className="flex h-full flex-col gap-4 p-7 transition-shadow duration-300 hover:shadow-sheet-sm"
            >
              <Icon name={item.icon} className="text-steel-600" />
              <h3 className="mt-1 font-heading text-[20px] leading-snug font-semibold text-steel-900">
                {item.title}
              </h3>
              <p className="text-[14.5px] leading-relaxed text-ink-800">
                {item.body}
              </p>
            </Frame>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}

function Ecosystem() {
  const { ecosystem } = solutions

  return (
    <section className="relative overflow-hidden bg-steel-900 py-22">
      <div className="bp-grid-dark absolute inset-0" aria-hidden />

      <div className="shell relative">
        <Reveal className="mb-13 text-center">
          <span className="kicker text-steel-300">{ecosystem.kicker}</span>
          <h2 className="mx-auto mt-3.5 max-w-4xl text-[clamp(1.9rem,3.6vw,2.9rem)] leading-[1.04] font-bold tracking-[-0.02em] text-paper">
            {ecosystem.title}
          </h2>
        </Reveal>

        <Stagger
          className="grid border border-steel-300/30 sm:grid-cols-2 lg:grid-cols-5"
          gap={0.1}
        >
          {ecosystem.steps.map((step, i) => (
            <StaggerItem
              key={step.n}
              className={
                "group/step px-6 py-7 transition-colors duration-350 hover:bg-steel-300/10" +
                (i < ecosystem.steps.length - 1
                  ? " border-b border-steel-300/30 sm:border-b-0 lg:border-r"
                  : "")
              }
            >
              <span className="font-heading text-[12px] tracking-[0.2em] text-steel-400">
                {step.n}
              </span>
              <h3 className="mt-3 mb-2 font-heading text-[21px] leading-snug font-semibold text-paper">
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed text-steel-300">
                {step.note}
              </p>
              <span className="mt-4 block h-px w-0 bg-steel-300/60 transition-[width] duration-500 ease-sheet group-hover/step:w-full" />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

function Quote() {
  return (
    <Section narrow className="text-center">
      <Reveal>
        <svg
          width="30"
          height="30"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mx-auto mb-7 text-steel"
          aria-hidden
        >
          <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
          <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
        </svg>
        <blockquote className="font-heading text-[clamp(1.75rem,3.8vw,2.9rem)] leading-[1.16] font-semibold tracking-[-0.02em] text-steel-900">
          “{home.quote.text}”
        </blockquote>
        <p className="mt-7 font-heading text-[12px] tracking-[0.22em] text-steel-700 uppercase">
          {home.quote.attribution}
        </p>
      </Reveal>
    </Section>
  )
}

function Founders() {
  return (
    <Section>
      <SectionHeading
        kicker={home.founders.kicker}
        title={home.founders.title}
        aside={
          <div className="mt-1">
            <ArrowLink href={home.founders.linkHref}>
              {home.founders.linkLabel}
            </ArrowLink>
          </div>
        }
        className="mb-11"
      />
      <FounderCards founders={site.founders} />
    </Section>
  )
}

function ContactTeaser() {
  return (
    <Section id="contact" bordered={false}>
      <div className="flex flex-wrap items-center gap-12">
        <div className="min-w-0 flex-[1_1_420px]">
          <Reveal>
            <span className="kicker">{home.contact.kicker}</span>
            <h2 className="mt-4 mb-5 text-[clamp(2.1rem,4.2vw,3.25rem)] leading-none font-bold tracking-[-0.022em] text-steel-900">
              {home.contact.title}
            </h2>
            <p className="mb-8 max-w-[44ch] text-base leading-relaxed text-ink-800">
              {home.contact.body}
            </p>
            <Magnetic>
              <EnquiryDialog
                content={contact}
                label="Start a conversation"
                size="lg"
              />
            </Magnetic>
          </Reveal>
        </div>

        <div className="min-w-0 flex-[1_1_380px]">
          <Stagger className="grid gap-4 sm:grid-cols-2" gap={0.1}>
            {site.founders.map((f) => (
              <StaggerItem key={f.id} className="h-full">
                <Frame
                  hover
                  className="flex h-full flex-col gap-2 bg-raised p-6"
                >
                  <span className="font-heading text-[19px] font-semibold text-steel-900">
                    {f.name}
                  </span>
                  <span className="mb-1 font-heading text-[11px] tracking-[0.18em] text-steel-700 uppercase">
                    {f.role}
                  </span>
                  <a
                    href={f.phoneHref}
                    className="w-fit text-sm text-ink-800 transition-colors hover:text-steel-700"
                  >
                    {f.phone}
                  </a>
                  <a
                    href={`mailto:${f.email}`}
                    className="w-fit text-sm break-all text-ink-800 transition-colors hover:text-steel-700"
                  >
                    {f.email}
                  </a>
                </Frame>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </Section>
  )
}
