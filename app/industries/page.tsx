import type { Metadata } from "next"

import { Frame } from "@/components/ds/frame"
import { Icon } from "@/components/ds/icon"
import { Reveal, Stagger, StaggerItem } from "@/components/ds/motion"
import { Section, SectionHeading, renderTitle } from "@/components/ds/section"
import { CtaBand } from "@/components/sections/cta-band"
import { TestimonialsSection } from "@/components/sections/testimonials"
import { industries } from "@/lib/content"

export const metadata: Metadata = {
  title: industries.page.metaTitle,
  description: industries.page.metaDescription,
  alternates: { canonical: "/industries" },
  openGraph: {
    title: industries.page.metaTitle,
    description: industries.page.metaDescription,
  },
}

export default function IndustriesPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          className="bp-grid absolute inset-0 [mask-image:radial-gradient(110%_80%_at_30%_0%,#000_0%,transparent_75%)] opacity-45"
          aria-hidden
        />
        <div className="shell relative py-16 md:py-20">
          <Reveal className="mb-6 flex items-start gap-3">
            <span className="mt-[9px] h-px w-8 flex-none bg-steel" />
            <span className="kicker">{industries.page.kicker}</span>
          </Reveal>
          <div className="flex flex-wrap items-end justify-between gap-8">
            <Reveal delay={80}>
              <h1 className="text-[clamp(2.5rem,5.2vw,4.2rem)] leading-[0.98] font-bold tracking-[-0.025em] text-steel-900">
                {renderTitle(industries.page.title)}
              </h1>
            </Reveal>
            <Reveal delay={160} className="max-w-[38ch]">
              <p className="text-[17px] leading-relaxed text-ink-800">
                {industries.page.intro}
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* A ruled index plate, every sector on the same rails, numbered. */}
      <Section bordered={false}>
        <Stagger className="grid border-t border-l border-line sm:grid-cols-2 lg:grid-cols-3">
          {industries.items.map((item) => (
            <StaggerItem key={item.n} className="h-full">
              <div className="group/ind flex h-full flex-col gap-3 border-r border-b border-line p-7 transition-colors duration-300 hover:bg-steel-100">
                <div className="flex items-center justify-between gap-3">
                  <Icon
                    name={item.icon}
                    size={22}
                    className="text-steel-600 transition-transform duration-400 ease-sheet group-hover/ind:-translate-y-0.5 group-hover/ind:scale-110"
                  />
                  <span className="font-heading text-[12px] tracking-[0.2em] text-steel-500">
                    {item.n}
                  </span>
                </div>
                <h2 className="mt-2 font-heading text-[21px] leading-snug font-semibold text-steel-900">
                  {item.name}
                </h2>
                <p className="text-[14px] leading-relaxed text-ink-800">
                  {item.note}
                </p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal delay={80} className="mt-11 max-w-[62ch]">
          <h2 className="mb-3 font-heading text-[28px] leading-tight font-semibold text-steel-900">
            {industries.closing.title}
          </h2>
          <p className="text-[16px] leading-relaxed text-ink-800">
            {industries.closing.body}
          </p>
        </Reveal>
      </Section>

      <Section ground="gradient">
        <SectionHeading
          kicker={industries.emerging.heading}
          title="Where we're building depth"
          intro={industries.emerging.note}
          className="mb-11"
        />

        <Stagger className="grid gap-6 md:grid-cols-2" gap={0.12}>
          {industries.emerging.items.map((item) => (
            <StaggerItem key={item.name} className="h-full">
              <Frame
                hover
                className="flex h-full flex-col gap-4 bg-raised p-8 transition-transform duration-300 ease-sheet hover:-translate-y-1"
              >
                <Icon name={item.icon} size={26} className="text-steel-600" />
                <h3 className="mt-1 font-heading text-[26px] leading-tight font-semibold text-steel-900">
                  {item.name}
                </h3>
                <p className="text-[15px] leading-relaxed text-ink-800">
                  {item.note}
                </p>
              </Frame>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      <TestimonialsSection />

      <CtaBand
        kicker="Start here"
        title="Tell us how your sector actually works."
        body="Every industry has a rhythm the software usually ignores. Walk us through yours and we'll tell you honestly whether we're the right people to build for it."
        primaryCta={{ label: "Start a conversation", href: "/contact" }}
        secondaryCta={{ label: "See our solutions", href: "/solutions" }}
        interest=""
      />
    </>
  )
}
