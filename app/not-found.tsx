import Link from "next/link"

import { Button } from "@/components/ds/button"
import { site } from "@/lib/content"

export default function NotFound() {
  return (
    <section className="relative flex min-h-[68vh] items-center overflow-hidden border-b border-line">
      <div
        className="bp-grid absolute inset-0 [mask-image:radial-gradient(90%_80%_at_50%_20%,#000_0%,transparent_75%)] opacity-45"
        aria-hidden
      />

      <div className="shell relative py-20 text-center">
        <span className="kicker">Error 404 · sheet not found</span>
        <h1 className="mx-auto mt-5 max-w-[16ch] text-[clamp(2.2rem,5vw,3.8rem)] leading-[1] font-bold tracking-[-0.025em] text-steel-900">
          This page isn&apos;t in the drawing set.
        </h1>
        <p className="mx-auto mt-5 max-w-[46ch] text-[16.5px] leading-relaxed text-ink-800">
          The link may be old, or the page may have moved. The index below will
          get you where you were going.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-3.5">
          <Button href="/" size="lg">
            Back to the home page
          </Button>
          <Button href="/contact" size="lg" variant="secondary">
            Talk to us
          </Button>
        </div>

        <nav className="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-3">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="font-heading text-[13px] tracking-[0.14em] text-steel-700 uppercase underline-offset-8 transition-colors hover:text-steel-900 hover:underline"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  )
}
