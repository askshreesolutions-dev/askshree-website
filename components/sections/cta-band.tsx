import { Button } from "@/components/ds/button"
import { Reveal } from "@/components/ds/motion"
import { renderTitle } from "@/components/ds/section"
import { EnquiryDialog } from "@/components/sections/enquiry-dialog"
import { contact } from "@/lib/content"
import type { Link } from "@/lib/content-types"

/**
 * The closing call to action: the one reversed field on a solution page,
 * steel ground with the drafting grid showing through.
 */
export function CtaBand({
  id,
  kicker,
  title,
  body,
  primaryCta,
  secondaryCta,
  interest,
}: {
  id?: string
  kicker: string
  title: string
  body: string
  primaryCta: Link
  secondaryCta: Link
  /**
   * When set, the primary action opens the enquiry form in place rather than
   * navigating, with this enquiry type preselected. Pass an empty string for a
   * general enquiry.
   */
  interest?: string
}) {
  return (
    <section id={id} className="relative overflow-hidden bg-steel-900 py-22">
      <div className="bp-grid-dark absolute inset-0" aria-hidden />
      {/* A soft light source behind the copy so the field isn't flat. */}
      <div
        className="pointer-events-none absolute -top-1/3 left-1/2 aspect-square w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(148,188,227,0.16),transparent_65%)]"
        aria-hidden
      />

      <div className="shell relative">
        <Reveal className="flex flex-wrap items-end justify-between gap-9">
          <div className="max-w-2xl">
            <span className="kicker text-steel-300">{kicker}</span>
            <h2 className="mt-4 text-[clamp(2rem,4vw,3.1rem)] leading-[1.03] font-bold tracking-[-0.022em] text-paper">
              {renderTitle(title)}
            </h2>
            <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-steel-200">
              {body}
            </p>
          </div>

          <div className="bp-marks-light flex flex-wrap gap-3.5">
            {interest === undefined ? (
              <Button href={primaryCta.href} size="lg">
                {primaryCta.label}
              </Button>
            ) : (
              <EnquiryDialog
                content={contact}
                label={primaryCta.label}
                interest={interest || undefined}
                size="lg"
              />
            )}
            <Button href={secondaryCta.href} size="lg" variant="onDark">
              {secondaryCta.label}
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
