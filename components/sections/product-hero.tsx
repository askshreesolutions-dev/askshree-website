import { Button } from "@/components/ds/button"
import { Magnetic, Reveal, Stagger, StaggerItem } from "@/components/ds/motion"
import { DashboardPanel } from "@/components/sections/dashboard-panel"
import { EnquiryDialog } from "@/components/sections/enquiry-dialog"
import { contact } from "@/lib/content"
import type { CrmContent, DashboardStat } from "@/lib/content-types"

/**
 * The shared opening for the CRM and ERP pages: a claim on the left, the
 * animated console on the right.
 */
export function ProductHero({
  hero,
  dashboard,
  interest,
}: {
  hero: CrmContent["hero"]
  /** Preselects the enquiry type when the demo request opens the form. */
  interest: string
  dashboard: {
    title: string
    badge: string
    footnote: string
    disclaimer: string
    stats: DashboardStat[]
    trend: { label: string; series: number[] }
    bars: { label: string; items: { name: string; value: number }[] }
  }
}) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div
        className="bp-grid absolute inset-0 [mask-image:radial-gradient(120%_90%_at_70%_8%,#000_0%,transparent_74%)] opacity-50"
        aria-hidden
      />

      <div className="shell relative">
        <div className="flex flex-wrap items-center gap-10 py-16 md:py-20">
          <div className="min-w-0 flex-[1_1_430px]">
            <Reveal className="mb-6 flex items-start gap-3">
              <span className="mt-[9px] h-px w-8 flex-none bg-steel" />
              <span className="kicker">{hero.eyebrow}</span>
            </Reveal>

            <Reveal delay={80}>
              <h1 className="mb-6 text-[clamp(2.3rem,4.8vw,3.9rem)] leading-[1] font-bold tracking-[-0.025em] text-steel-900">
                {hero.title}
                <span className="block text-steel-600">{hero.titleAccent}</span>
              </h1>
            </Reveal>

            <Reveal delay={160}>
              <p className="mb-8 max-w-[52ch] text-[17.5px] leading-[1.68] text-ink-800">
                {hero.body}
              </p>
            </Reveal>

            <Reveal delay={240} className="mb-9 flex flex-wrap gap-3.5">
              <Magnetic>
                <EnquiryDialog
                  content={contact}
                  label={hero.primaryCta.label}
                  interest={interest}
                  size="lg"
                />
              </Magnetic>
              <Button
                href={hero.secondaryCta.href}
                size="lg"
                variant="secondary"
              >
                {hero.secondaryCta.label}
              </Button>
            </Reveal>

            <Stagger
              className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2"
              delay={0.3}
            >
              {hero.proofPoints.map((point) => (
                <StaggerItem
                  key={point}
                  className="flex items-center gap-2.5 text-[13.5px] text-ink-700"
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
                    className="flex-none text-steel-600"
                    aria-hidden
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  {point}
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          <div className="min-w-0 flex-[1_1_460px]">
            <Reveal delay={140}>
              <DashboardPanel {...dashboard} />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
