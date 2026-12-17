import { Frame } from "@/components/ds/frame"
import { Stagger, StaggerItem } from "@/components/ds/motion"
import { Section, SectionHeading } from "@/components/ds/section"
import { Tag } from "@/components/ds/tag"
import { testimonials, type Testimonial } from "@/lib/content"
import { cn } from "@/lib/utils"

function QuoteMark({ className }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
      <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
    </svg>
  )
}

export function TestimonialsSection() {
  return (
    <Section ground="tint">
      <SectionHeading
        kicker={testimonials.kicker}
        title={testimonials.title}
        intro={testimonials.intro}
        className="mb-11"
      />

      <Stagger className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" gap={0.09}>
        {testimonials.items.map((item) => (
          <StaggerItem key={item.id} as="article" className="h-full">
            <TestimonialCard item={item} />
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}

export function TestimonialCard({
  item,
  full = false,
  className,
}: {
  item: Testimonial
  /** Show the client's whole statement rather than the pull quote. */
  full?: boolean
  className?: string
}) {
  return (
    <Frame
      as="figure"
      hover
      className={cn(
        "flex h-full flex-col gap-5 bg-raised p-7 transition-transform duration-300 ease-sheet hover:-translate-y-1",
        className
      )}
    >
      <QuoteMark className="text-steel-500" />

      <blockquote className="flex-1 text-[15.5px] leading-relaxed text-ink-900">
        {full ? item.quote : item.pullQuote}
      </blockquote>

      <figcaption className="flex flex-col gap-2.5 border-t border-line pt-5">
        <span className="font-heading text-[19px] leading-tight text-steel-900">
          {item.client}
        </span>
        <span className="font-heading text-[11.5px] tracking-[0.16em] text-steel-700 uppercase">
          {item.industry}
        </span>
        <span className="mt-1">
          <Tag>{item.service}</Tag>
        </span>
      </figcaption>
    </Frame>
  )
}
