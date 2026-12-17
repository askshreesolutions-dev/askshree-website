import type { Metadata } from "next"
import Link from "next/link"

import { Button } from "@/components/ds/button"
import { Frame } from "@/components/ds/frame"
import { Icon } from "@/components/ds/icon"
import { Reveal, Stagger, StaggerItem } from "@/components/ds/motion"
import { Section, renderTitle } from "@/components/ds/section"
import { CtaBand } from "@/components/sections/cta-band"
import { IndustryTicker } from "@/components/sections/industry-ticker"
import { solutions } from "@/lib/content"

export const metadata: Metadata = {
  title: solutions.page.metaTitle,
  description: solutions.page.metaDescription,
  alternates: { canonical: "/solutions" },
  openGraph: {
    title: solutions.page.metaTitle,
    description: solutions.page.metaDescription,
  },
}

export default function SolutionsPage() {
  return (
    <>
      <PageHero />
      <IndustryTicker />

      <Section bordered={false} className="pb-10">
        <div className="flex flex-col">
          {solutions.items.map((item, i) => (
            <SolutionEntry key={item.id} item={item} index={i} />
          ))}
        </div>
      </Section>

      <Ecosystem />

      <CtaBand
        kicker="Next step"
        title="Not sure which lever to pull first?"
        body="Tell us where the business is losing time or revenue today. We'll tell you which of these actually helps, and which would be a distraction."
        primaryCta={{ label: "Start a conversation", href: "/contact" }}
        secondaryCta={{ label: "Read about us", href: "/about" }}
        interest=""
      />
    </>
  )
}

function PageHero() {
  const { page } = solutions

  return (
    <section className="relative overflow-hidden border-b border-line">
      <div
        className="bp-grid absolute inset-0 [mask-image:radial-gradient(110%_80%_at_30%_0%,#000_0%,transparent_75%)] opacity-45"
        aria-hidden
      />
      <div className="shell relative py-16 md:py-20">
        <Reveal className="mb-6 flex items-start gap-3">
          <span className="mt-[9px] h-px w-8 flex-none bg-steel" />
          <span className="kicker">{page.kicker}</span>
        </Reveal>

        <div className="flex flex-wrap items-end justify-between gap-8">
          <Reveal delay={80}>
            <h1 className="text-[clamp(2.5rem,5.2vw,4.2rem)] leading-[0.98] font-bold tracking-[-0.025em] text-steel-900">
              {renderTitle(page.title)}
            </h1>
          </Reveal>
          <Reveal delay={160} className="max-w-[38ch]">
            <p className="text-[17px] leading-relaxed text-ink-800">
              {page.intro}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function SolutionEntry({
  item,
  index,
}: {
  item: (typeof solutions.items)[number]
  index: number
}) {
  return (
    <Reveal delay={index * 40}>
      <article
        id={item.id}
        className="group/sol flex flex-wrap gap-8 border-b border-line py-11 last:border-b-0"
      >
        <div className="flex min-w-0 flex-[1_1_300px] gap-5">
          <span className="pt-2 font-heading text-[13px] tracking-[0.18em] text-steel-500">
            {item.n}
          </span>
          <div>
            <Icon
              name={item.icon}
              size={26}
              className="mb-4 text-steel-600 transition-transform duration-400 ease-sheet group-hover/sol:-translate-y-0.5 group-hover/sol:scale-110"
            />
            <h2 className="mb-2 font-heading text-[30px] leading-tight font-semibold tracking-[-0.012em] text-steel-900">
              {item.title}
            </h2>
            <p className="font-heading text-[13px] tracking-[0.16em] text-steel-700 uppercase">
              {item.short}
            </p>
          </div>
        </div>

        <div className="min-w-0 flex-[1_1_440px]">
          <p className="mb-6 max-w-[58ch] text-[16px] leading-[1.7] text-ink-800">
            {item.long}
          </p>

          <Frame className="bg-raised p-6">
            <ul className="grid gap-3 sm:grid-cols-2">
              {item.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-[14px] leading-snug text-ink-800"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mt-1 flex-none text-steel-600"
                    aria-hidden
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  {point}
                </li>
              ))}
            </ul>
          </Frame>

          {item.href && (
            <div className="mt-6">
              <Button href={item.href} variant="secondary" size="md">
                {item.linkLabel}
                <svg
                  width="16"
                  height="16"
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
            </div>
          )}
        </div>
      </article>
    </Reveal>
  )
}

function Ecosystem() {
  const { ecosystem } = solutions

  return (
    <section className="relative overflow-hidden border-y border-line bg-steel-900 py-22">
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

        <Reveal delay={120} className="mt-9 text-center">
          <Link
            href="/industries"
            className="font-heading text-[12.5px] tracking-[0.18em] text-steel-300 uppercase underline-offset-8 transition-colors hover:text-paper hover:underline"
          >
            See the industries we build this for
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
