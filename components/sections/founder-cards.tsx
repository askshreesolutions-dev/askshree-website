import { Frame } from "@/components/ds/frame"
import { LinkedInIcon } from "@/components/ds/icon"
import { Stagger, StaggerItem } from "@/components/ds/motion"
import type { Founder } from "@/lib/content-types"

export function FounderCards({ founders }: { founders: Founder[] }) {
  return (
    <Stagger className="grid gap-6 md:grid-cols-2" gap={0.12}>
      {founders.map((f) => (
        <StaggerItem key={f.id} as="article" className="h-full">
          <Frame hover className="flex h-full flex-col gap-5 p-7">
            <div className="flex items-center gap-4">
              <span className="grid size-[66px] flex-none place-items-center bg-steel-900 font-heading text-2xl font-bold tracking-[0.06em] text-paper">
                {f.initials}
              </span>
              <div>
                <h3 className="font-heading text-[25px] leading-tight text-steel-900">
                  {f.name}
                </h3>
                <p className="mt-1 font-heading text-[12px] tracking-[0.18em] text-steel-700 uppercase">
                  {f.role}
                </p>
              </div>
            </div>

            <p className="text-[15px] leading-relaxed text-ink-800">
              {f.shortBio}
            </p>

            <blockquote className="border-l-2 border-steel-400 pl-4 font-heading text-[18px] leading-snug text-steel-800">
              “{f.quote}”
            </blockquote>

            <a
              href={f.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="group/li mt-auto inline-flex w-fit items-center gap-2.5 font-heading text-[12px] tracking-[0.16em] text-steel-700 uppercase transition-colors hover:text-steel-900"
            >
              <LinkedInIcon size={14} />
              LinkedIn
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-transform duration-250 ease-sheet group-hover/li:translate-x-1 group-hover/li:-translate-y-1"
                aria-hidden
              >
                <path d="M7 17 17 7M17 7h-7M17 7v7" />
              </svg>
            </a>
          </Frame>
        </StaggerItem>
      ))}
    </Stagger>
  )
}
