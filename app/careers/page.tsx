import type { Metadata } from "next"

import { ArrowLink, Button } from "@/components/ds/button"
import { Frame } from "@/components/ds/frame"
import { Icon } from "@/components/ds/icon"
import { Magnetic, Reveal, Stagger, StaggerItem } from "@/components/ds/motion"
import { Section, SectionHeading } from "@/components/ds/section"
import { ApplicationDialog } from "@/components/sections/application-dialog"
import { ApplicationForm } from "@/components/sections/application-form"
import { RoleList } from "@/components/sections/role-list"
import { careers, site } from "@/lib/content"

export const metadata: Metadata = {
  title: careers.meta.title,
  description: careers.meta.description,
  alternates: { canonical: "/careers" },
  openGraph: {
    title: careers.meta.title,
    description: careers.meta.description,
  },
}

export default function CareersPage() {
  return (
    <>
      <Hero />
      <Why />
      <Roles />
      <Hiring />
      <Benefits />
      <Apply />
    </>
  )
}

function Hero() {
  const { hero } = careers

  return (
    <section className="relative overflow-hidden border-b border-line">
      <div
        className="bp-grid absolute inset-0 [mask-image:radial-gradient(120%_90%_at_70%_8%,#000_0%,transparent_74%)] opacity-45"
        aria-hidden
      />

      <div className="shell relative">
        <div className="flex flex-wrap items-center gap-12 py-16 md:py-20">
          <div className="min-w-0 flex-[1_1_480px]">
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

            <Reveal delay={160}>
              <p className="mb-9 max-w-[56ch] text-[16.5px] leading-[1.72] text-ink-800">
                {hero.body}
              </p>
            </Reveal>

            <Reveal delay={240} className="flex flex-wrap gap-3.5">
              <Magnetic>
                <Button href={hero.primaryCta.href} size="lg">
                  {hero.primaryCta.label}
                </Button>
              </Magnetic>
              <Button
                href={hero.secondaryCta.href}
                size="lg"
                variant="secondary"
              >
                {hero.secondaryCta.label}
              </Button>
            </Reveal>
          </div>

          {/* The same ruled sheet the about page opens with, carrying the three
              numbers a candidate actually wants up front. */}
          <div className="min-w-0 flex-[1_1_320px]">
            <Reveal delay={200}>
              <Frame className="bg-raised">
                <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-4">
                  <span className="font-heading text-[11px] tracking-[0.2em] text-steel-700 uppercase">
                    At a glance
                  </span>
                  <span className="size-1.5 animate-pulse-dot rounded-full bg-steel" />
                </div>
                {hero.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex items-baseline gap-5 border-b border-line px-6 py-5 transition-colors duration-300 last:border-b-0 hover:bg-steel-100"
                  >
                    <span className="font-heading text-[34px] leading-none font-bold tracking-[-0.02em] text-steel-900 tabular-nums">
                      {stat.value}
                    </span>
                    <span className="text-[14px] leading-snug text-ink-800">
                      {stat.label}
                    </span>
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

function Why() {
  const { why } = careers

  return (
    <Section ground="gradient">
      <SectionHeading
        kicker={why.kicker}
        title={why.title}
        intro={why.intro}
        className="mb-13"
      />

      <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {why.items.map((item) => (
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
  )
}

function Roles() {
  const { roles } = careers

  return (
    <Section id="open-roles">
      <div className="flex flex-wrap gap-14">
        <div className="min-w-0 flex-[1_1_300px]">
          <Reveal className="lg:sticky lg:top-[calc(var(--header-h)+48px)]">
            <span className="kicker">{roles.kicker}</span>
            <h2 className="mt-4 mb-5 text-[clamp(2.1rem,4.2vw,3.25rem)] leading-none font-bold tracking-[-0.022em] text-steel-900">
              {roles.title}
            </h2>
            <p className="max-w-[36ch] text-base leading-relaxed text-ink-800">
              {roles.intro}
            </p>
            <div className="mt-8">
              <ArrowLink href="#apply">Apply without a role</ArrowLink>
            </div>
          </Reveal>
        </div>

        <div className="min-w-0 flex-[1_1_560px]">
          <RoleList content={careers} />
        </div>
      </div>
    </Section>
  )
}

function Hiring() {
  const { hiring } = careers

  return (
    <Section id="how-we-hire" ground="tint">
      <SectionHeading
        kicker={hiring.kicker}
        title={hiring.title}
        intro={hiring.intro}
        className="mb-13"
      />

      <Stagger
        className="grid border border-line bg-raised sm:grid-cols-2 lg:grid-cols-4"
        gap={0.1}
      >
        {hiring.steps.map((step, i) => (
          <StaggerItem
            key={step.n}
            className={
              "group/step px-6 py-7 transition-colors duration-350 hover:bg-steel-100" +
              (i < hiring.steps.length - 1
                ? " border-b border-line sm:border-b-0 lg:border-r"
                : "")
            }
          >
            <span className="font-heading text-[12px] tracking-[0.2em] text-steel-500">
              {step.n}
            </span>
            <h3 className="mt-3 mb-2 font-heading text-[21px] leading-snug font-semibold text-steel-900">
              {step.title}
            </h3>
            <p className="text-sm leading-relaxed text-ink-800">{step.note}</p>
            {/* The rule draws itself under the step on hover, the same tell the
                ecosystem band on the home page uses. */}
            <span className="mt-4 block h-px w-0 bg-steel-400 transition-[width] duration-500 ease-sheet group-hover/step:w-full" />
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}

function Benefits() {
  const { benefits } = careers

  return (
    <Section>
      <div className="flex flex-wrap gap-12">
        <div className="min-w-0 flex-[1_1_320px]">
          <Reveal>
            <span className="kicker">{benefits.kicker}</span>
            <h2 className="mt-4 max-w-[16ch] text-[clamp(2rem,4vw,3rem)] leading-[1.02] font-bold tracking-[-0.022em] text-steel-900">
              {benefits.title}
            </h2>
          </Reveal>
        </div>

        <div className="min-w-0 flex-[1_1_460px]">
          <Stagger className="grid gap-x-8 sm:grid-cols-2" gap={0.08}>
            {benefits.items.map((item) => (
              <StaggerItem key={item}>
                <div className="flex items-start gap-3 border-b border-line py-4 text-[15.5px] leading-[1.6] text-ink-800">
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mt-1 shrink-0 text-steel-600"
                    aria-hidden
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  {item}
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </Section>
  )
}

function Apply() {
  const { cta } = careers

  return (
    <section
      id="apply"
      className="relative overflow-hidden border-b border-line bg-steel-900 py-22"
    >
      <div className="bp-grid-dark absolute inset-0" aria-hidden />
      <div
        className="pointer-events-none absolute -top-1/3 left-1/2 aspect-square w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(148,188,227,0.16),transparent_65%)]"
        aria-hidden
      />

      <div className="shell relative">
        <div className="flex flex-wrap items-start gap-12">
          <div className="min-w-0 flex-[1_1_400px]">
            <Reveal>
              <span className="kicker text-steel-300">{cta.kicker}</span>
              <h2 className="mt-4 text-[clamp(2rem,4vw,3.1rem)] leading-[1.03] font-bold tracking-[-0.022em] text-paper">
                {cta.title}
              </h2>
              <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-steel-200">
                {cta.body}
              </p>

              <div className="bp-marks-light mt-9 flex flex-wrap gap-3.5">
                <Magnetic>
                  <ApplicationDialog
                    content={careers}
                    label={cta.primaryCta.label}
                    size="lg"
                  />
                </Magnetic>
                <Button href={cta.secondaryCta.href} size="lg" variant="onDark">
                  {cta.secondaryCta.label}
                </Button>
              </div>

              <p className="mt-9 text-[14px] leading-relaxed text-steel-300">
                Rather just email us?{" "}
                <a
                  href={`mailto:${site.contact.generalEmail}`}
                  className="text-steel-200 underline underline-offset-4 transition-colors hover:text-paper"
                >
                  {site.contact.generalEmail}
                </a>
              </p>
            </Reveal>
          </div>

          {/* The form itself, not only a button: someone who scrolled this far
              has decided, and should not have to open a dialog to act on it. */}
          <div className="min-w-0 flex-[1_1_420px]">
            <Reveal delay={120}>
              <Frame className="bp-marks-light bg-paper p-7 md:p-8">
                <ApplicationForm
                  content={careers.form}
                  roles={careers.roles.items}
                  bare
                />
              </Frame>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
