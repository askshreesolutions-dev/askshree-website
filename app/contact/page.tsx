import { Suspense } from "react"
import type { Metadata } from "next"

import { Frame } from "@/components/ds/frame"
import { LinkedInIcon } from "@/components/ds/icon"
import { Reveal, Stagger, StaggerItem } from "@/components/ds/motion"
import { Section } from "@/components/ds/section"
import { EnquiryFormWithQuery } from "@/components/sections/enquiry-form-query"
import { contact, site } from "@/lib/content"

export const metadata: Metadata = {
  title: contact.meta.title,
  description: contact.meta.description,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: contact.meta.title,
    description: contact.meta.description,
  },
}

export default function ContactPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          className="bp-grid absolute inset-0 [mask-image:radial-gradient(110%_85%_at_25%_0%,#000_0%,transparent_78%)] opacity-45"
          aria-hidden
        />

        <div className="shell relative py-14 md:py-18">
          <div className="flex flex-wrap gap-12">
            <div className="min-w-0 flex-[1_1_400px]">
              <Reveal className="mb-6 flex items-start gap-3">
                <span className="mt-[9px] h-px w-8 flex-none bg-steel" />
                <span className="kicker">{contact.hero.eyebrow}</span>
              </Reveal>

              <Reveal delay={80}>
                <h1 className="mb-5 max-w-[18ch] text-[clamp(2.3rem,4.8vw,3.7rem)] leading-[1] font-bold tracking-[-0.025em] text-steel-900">
                  {contact.hero.title}
                </h1>
                <p className="mb-9 max-w-[46ch] text-[17px] leading-relaxed text-ink-800">
                  {contact.hero.body}
                </p>
              </Reveal>

              <Reveal delay={160}>
                <h2 className="mb-1.5 font-heading text-[11px] tracking-[0.2em] text-steel-700 uppercase">
                  {contact.aside.heading}
                </h2>
                <p className="mb-5 text-[13.5px] text-ink-700">
                  {contact.aside.note}
                </p>
              </Reveal>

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
                      <a
                        href={f.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex w-fit items-center gap-2 font-heading text-[11px] tracking-[0.16em] text-steel-700 uppercase transition-colors hover:text-steel-900"
                      >
                        <LinkedInIcon size={13} />
                        LinkedIn
                      </a>
                    </Frame>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>

            <div className="min-w-0 flex-[1_1_420px]">
              <Reveal delay={120}>
                {/* useSearchParams needs a Suspense boundary to keep the rest of
                    the page statically prerendered. */}
                <Suspense fallback={<FormSkeleton />}>
                  <EnquiryFormWithQuery content={contact.form} />
                </Suspense>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <Section ground="tint" bordered={false}>
        <Reveal>
          <h2 className="mb-9 font-heading text-[11px] tracking-[0.2em] text-steel-700 uppercase">
            {contact.expectations.heading}
          </h2>
        </Reveal>

        <Stagger className="grid gap-px bg-line sm:grid-cols-3" gap={0.1}>
          {contact.expectations.steps.map((step) => (
            <StaggerItem key={step.n} className="h-full">
              <div className="flex h-full flex-col gap-3 bg-paper p-7 transition-colors duration-300 hover:bg-raised">
                <span className="font-heading text-[12px] tracking-[0.2em] text-steel-500">
                  {step.n}
                </span>
                <h3 className="font-heading text-[21px] leading-snug font-semibold text-steel-900">
                  {step.title}
                </h3>
                <p className="text-[14.5px] leading-relaxed text-ink-800">
                  {step.note}
                </p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>
    </>
  )
}

function FormSkeleton() {
  return (
    <Frame className="bg-steel-100 p-7 md:p-8">
      <div className="flex flex-col gap-4">
        <div className="h-7 w-32 bg-raised" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-[70px] bg-raised" />
          <div className="h-[70px] bg-raised" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-[70px] bg-raised" />
          <div className="h-[70px] bg-raised" />
        </div>
        <div className="h-[70px] bg-raised" />
        <div className="h-[140px] bg-raised" />
      </div>
    </Frame>
  )
}
