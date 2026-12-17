import type { Metadata } from "next"

import { ArrowLink } from "@/components/ds/button"
import { Frame } from "@/components/ds/frame"
import { Icon } from "@/components/ds/icon"
import { Reveal, Stagger, StaggerItem } from "@/components/ds/motion"
import { Section, SectionHeading } from "@/components/ds/section"
import { Tag } from "@/components/ds/tag"
import { CtaBand } from "@/components/sections/cta-band"
import { ProductHero } from "@/components/sections/product-hero"
import { TestimonialCard } from "@/components/sections/testimonials"
import { WorkflowRail } from "@/components/sections/workflow-rail"
import { crm, getTestimonial } from "@/lib/content"

export const metadata: Metadata = {
  title: crm.meta.title,
  description: crm.meta.description,
  alternates: { canonical: "/solutions/crm" },
  openGraph: { title: crm.meta.title, description: crm.meta.description },
}

export default function CrmPage() {
  const testimonial = getTestimonial(crm.testimonialId)

  return (
    <>
      <ProductHero
        interest="crm"
        hero={crm.hero}
        dashboard={{
          title: crm.dashboard.title,
          badge: crm.dashboard.badge,
          footnote: crm.dashboard.footnote,
          disclaimer: crm.dashboard.disclaimer,
          stats: crm.dashboard.stats,
          trend: crm.dashboard.trend,
          bars: {
            label: crm.dashboard.funnel.label,
            items: crm.dashboard.funnel.stages,
          },
        }}
      />

      <Section ground="tint">
        <SectionHeading
          kicker={crm.problems.kicker}
          title={crm.problems.title}
          align="center"
          className="mb-12"
        />

        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {crm.problems.items.map((item) => (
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
          kicker={crm.features.kicker}
          title={crm.features.title}
          intro={crm.features.intro}
          className="mb-12"
        />

        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {crm.features.items.map((item) => (
            <StaggerItem key={item.title} className="h-full">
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

      <Section ground="gradient">
        <SectionHeading
          kicker={crm.workflow.kicker}
          title={crm.workflow.title}
          align="center"
          className="mb-14"
        />
        <WorkflowRail steps={crm.workflow.steps} />
      </Section>

      {testimonial && (
        <Section>
          <div className="flex flex-wrap items-center gap-12">
            <div className="min-w-0 flex-[1_1_320px]">
              <Reveal>
                <span className="kicker">In their words</span>
                <h2 className="mt-4 max-w-[18ch] text-[clamp(1.9rem,3.6vw,2.7rem)] leading-none font-bold tracking-[-0.022em] text-steel-900">
                  Built around an existing process, not against it.
                </h2>
                <p className="mt-5 max-w-[40ch] text-base leading-relaxed text-ink-800">
                  {testimonial.client} came to us with administration spread
                  across systems that didn&apos;t talk to each other.
                </p>
              </Reveal>
            </div>
            <div className="min-w-0 flex-[1_1_420px]">
              <Reveal delay={120}>
                <TestimonialCard item={testimonial} full />
              </Reveal>
            </div>
          </div>
        </Section>
      )}

      <Section id="industries" ground="tint">
        <Reveal className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <h2 className="text-[clamp(1.8rem,3.4vw,2.6rem)] leading-none font-bold tracking-[-0.022em] text-steel-900">
            {crm.industries.title}
          </h2>
          <ArrowLink href={crm.industries.linkHref}>
            {crm.industries.linkLabel}
          </ArrowLink>
        </Reveal>

        <Stagger className="flex flex-wrap gap-2.5" gap={0.05}>
          {crm.industries.tags.map((tag) => (
            <StaggerItem key={tag}>
              <Tag className="px-4 py-2 text-[13px]">{tag}</Tag>
            </StaggerItem>
          ))}
          <StaggerItem>
            <Tag variant="outline" className="px-4 py-2 text-[13px]">
              {crm.industries.outlineTag}
            </Tag>
          </StaggerItem>
        </Stagger>
      </Section>

      <CtaBand id="demo" {...crm.cta} interest="crm" />
    </>
  )
}
