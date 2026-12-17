import Image from "next/image"
import Link from "next/link"

import { LinkedInIcon } from "@/components/ds/icon"
import { Reveal } from "@/components/ds/motion"
import type { SiteContent } from "@/lib/content-types"

export function SiteFooter({ site }: { site: SiteContent }) {
  const year = new Date().getFullYear()

  return (
    <footer className="relative border-t border-line bg-steel-100">
      <div className="bp-grid absolute inset-0 opacity-30" aria-hidden />

      <div className="shell relative flex flex-wrap gap-11 pt-14 pb-8">
        <div className="min-w-0 flex-[1_1_300px]">
          <Reveal>
            <Image
              src="/brand/lockup.png"
              alt={site.name}
              width={450}
              height={320}
              sizes="113px"
              className="mb-5 h-20 w-auto"
            />
            <p className="max-w-[34ch] text-[14.5px] leading-relaxed text-ink-800">
              {site.footer.blurb}
            </p>
          </Reveal>
        </div>

        {site.footer.columns.map((col, i) => (
          <div key={col.heading} className="flex-[0_1_180px]">
            <Reveal delay={60 * (i + 1)}>
              <h2 className="mb-4 font-heading text-[11px] tracking-[0.2em] text-steel-700 uppercase">
                {col.heading}
              </h2>
              <div className="flex flex-col gap-2.5 text-[14.5px]">
                {col.links.map((link) => (
                  <Link
                    key={link.href + link.label}
                    href={link.href}
                    className="w-fit text-ink-800 transition-colors duration-250 hover:text-steel-700"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>
        ))}

        <div className="flex-[0_1_260px]">
          <Reveal delay={180}>
            <h2 className="mb-4 font-heading text-[11px] tracking-[0.2em] text-steel-700 uppercase">
              Talk to us
            </h2>
            <div className="flex flex-col gap-4">
              {site.founders.map((f) => (
                <div key={f.id} className="flex flex-col gap-1 text-[14px]">
                  <span className="font-heading text-[15px] text-steel-900">
                    {f.name}
                  </span>
                  <a
                    href={`mailto:${f.email}`}
                    className="w-fit break-all text-ink-800 transition-colors duration-250 hover:text-steel-700"
                  >
                    {f.email}
                  </a>
                  <a
                    href={f.phoneHref}
                    className="w-fit text-ink-800 transition-colors duration-250 hover:text-steel-700"
                  >
                    {f.phone}
                  </a>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      <div className="shell relative flex flex-wrap items-center justify-between gap-4 border-t border-line py-5 text-[12.5px] tracking-[0.06em] text-ink-700">
        <span>
          © {year} {site.name}. All rights reserved.
        </span>
        <span className="flex flex-wrap items-center gap-5">
          {site.founders.map((f) => (
            <a
              key={f.id}
              href={f.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-ink-700 transition-colors duration-250 hover:text-steel-700"
            >
              <LinkedInIcon size={13} />
              {f.name.split(" ")[0]}
            </a>
          ))}
        </span>
      </div>
    </footer>
  )
}
