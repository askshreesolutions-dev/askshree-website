import type { Metadata } from "next"

import { Frame } from "@/components/ds/frame"
import { Icon } from "@/components/ds/icon"
import { Reveal, Stagger, StaggerItem } from "@/components/ds/motion"
import { Section, SectionHeading, renderTitle } from "@/components/ds/section"
import { CtaBand } from "@/components/sections/cta-band"
import { ProductHero } from "@/components/sections/product-hero"
import { TestimonialCard } from "@/components/sections/testimonials"
import { erp, getTestimonial } from "@/lib/content"

export const metadata: Metadata = {
  title: erp.meta.title,
  description: erp.meta.description,
  alternates: { canonical: "/solutions/erp" },
  openGraph: { title: erp.meta.title, description: erp.meta.description },
}

export default function ErpPage() {
  return (
    <>
      <ProductHero
        interest="erp"
        hero={erp.hero}
        dashboard={{
          title: erp.dashboard.title,
          badge: erp.dashboard.badge,
          footnote: erp.dashboard.footnote,
          disclaimer: erp.dashboard.disclaimer,
          stats: erp.dashboard.stats,
          trend: erp.dashboard.trend,
          bars: {
            label: erp.dashboard.breakdown.label,
            items: erp.dashboard.breakdown.segments,
          },
        }}
      />

      <Section ground="tint">
        <SectionHeading
          kicker={erp.problems.kicker}
          title={erp.problems.title}
          align="center"
          className="mb-12"
        />

        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {erp.problems.items.map((item) => (
            <StaggerItem key={item.title} className="h-full">
              <Frame
                hover
                className="flex h-full flex-col gap-3.5 bg-raised p-6"
              >
                <Icon name={item.icon} size={20} className="text-steel-600" />
                <h3 className="font-heading text-[18px] leading-snug font-semibold text-steel-900">
                  {item.title}
                </h3>
                <p className="text-[14px] leading-relaxed text-ink-800">
                  {item.body}
                </p>
              </Frame>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      <Section>
        <SectionHeading
          kicker={erp.modules.kicker}
          title={erp.modules.title}
          intro={erp.modules.intro}
          className="mb-12"
        />

        {/* Modules read as a plate of equal cells, one grid, hairline ruled. */}
        <Stagger className="grid border-t border-l border-line sm:grid-cols-2 lg:grid-cols-4">
          {erp.modules.items.map((item) => (
            <StaggerItem key={item.title} className="h-full">
              <div className="group/mod flex h-full flex-col gap-3 border-r border-b border-line p-6 transition-colors duration-300 hover:bg-steel-100">
                <Icon
                  name={item.icon}
                  size={21}
                  className="text-steel-600 transition-transform duration-400 ease-sheet group-hover/mod:-translate-y-0.5 group-hover/mod:scale-110"
                />
                <h3 className="mt-1 font-heading text-[18px] leading-snug font-semibold text-steel-900">
                  {item.title}
                </h3>
                <p className="text-[13.5px] leading-relaxed text-ink-800">
                  {item.body}
                </p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      <Section ground="gradient">
        <SectionHeading
          kicker={erp.verticals.kicker}
          title={erp.verticals.title}
          className="mb-11"
        />

        <Stagger
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          gap={0.09}
        >
          {erp.verticals.items.map((item) => (
            <StaggerItem key={item.name} className="h-full">
              <Frame
                hover
                className="flex h-full flex-col gap-4 bg-raised p-7 transition-transform duration-300 ease-sheet hover:-translate-y-1"
              >
                <Icon name={item.icon} className="text-steel-600" />
                <h3 className="mt-1 font-heading text-[19px] leading-snug font-semibold text-steel-900">
                  {item.name}
                </h3>
                <p className="text-[14px] leading-relaxed text-ink-800">
                  {item.body}
                </p>
              </Frame>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      <CaseStudy />
      <TrustBar />

      <CtaBand id="demo" {...erp.cta} interest="erp" />
    </>
  )
}

function CaseStudy() {
  const { caseStudy } = erp
  const testimonial = getTestimonial(caseStudy.testimonialId)

  return (
    <Section>
      <Reveal className="mb-10">
        <span className="kicker">{caseStudy.kicker}</span>
        <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] leading-none font-bold tracking-[-0.022em] text-steel-900">
          {renderTitle(caseStudy.title)}
        </h2>
        <p className="mt-3 font-heading text-[17px] tracking-[0.02em] text-steel-700">
          {caseStudy.subtitle} · {caseStudy.industry}
        </p>
      </Reveal>

      <div className="flex flex-wrap gap-6">
        <div className="min-w-0 flex-[1_1_480px]">
          <Stagger
            className="grid h-full gap-px bg-line sm:grid-cols-3"
            gap={0.1}
          >
            {caseStudy.columns.map((col) => (
              <StaggerItem key={col.heading} className="h-full">
                <div className="flex h-full flex-col gap-3 bg-raised p-6">
                  <h3 className="font-heading text-[11px] tracking-[0.2em] text-steel-700 uppercase">
                    {col.heading}
                  </h3>
                  {col.body && (
                    <p className="text-[14.5px] leading-relaxed text-ink-800">
                      {col.body}
                    </p>
                  )}
                  {col.items && (
                    <ul className="flex flex-col gap-2.5">
                      {col.items.map((entry) => (
                        <li
                          key={entry}
                          className="flex items-start gap-2.5 text-[14.5px] leading-snug text-ink-800"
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
                          {entry}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        {testimonial && (
          <div className="min-w-0 flex-[1_1_320px]">
            <Reveal delay={140} className="h-full">
              <TestimonialCard item={testimonial} full className="h-full" />
            </Reveal>
          </div>
        )}
      </div>
    </Section>
  )
}

function TrustBar() {
  return (
    <section className="border-b border-line bg-steel-100 py-7">
      <div className="shell">
        <Stagger
          className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4"
          gap={0.07}
        >
          {erp.trustBar.map((item) => (
            <StaggerItem
              key={item.label}
              className="flex items-center gap-2.5 font-heading text-[12.5px] tracking-[0.12em] text-steel-800 uppercase"
            >
              <Icon name={item.icon} size={17} className="text-steel-600" />
              {item.label}
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
