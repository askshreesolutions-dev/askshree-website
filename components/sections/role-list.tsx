"use client"

import { Accordion } from "@base-ui/react/accordion"

import { Icon } from "@/components/ds/icon"
import { Reveal } from "@/components/ds/motion"
import { Tag } from "@/components/ds/tag"
import { ApplicationDialog } from "@/components/sections/application-dialog"
import type { CareersContent } from "@/lib/content-types"

/**
 * The open roles, as an accordion.
 *
 * Six roles with four bullets each is far more than fits on a screen, and a
 * careers page is scanned before it is read: the closed state is the scannable
 * list (title, team, location, one line), and opening one is the reading state.
 *
 * Base UI drives the open/closed logic and the accessibility wiring. The height
 * transition rides its `--accordion-panel-height` variable rather than a
 * measured JS animation, so it stays on the compositor and costs nothing on
 * scroll; `prefers-reduced-motion` is handled globally in `globals.css`, which
 * zeroes every transition duration.
 */
export function RoleList({ content }: { content: CareersContent }) {
  const { roles } = content

  if (roles.items.length === 0) {
    return (
      <Reveal>
        <p className="border-t border-line pt-8 text-[16px] leading-relaxed text-ink-800">
          {roles.empty}
        </p>
      </Reveal>
    )
  }

  return (
    <Accordion.Root className="border-t border-line">
      {roles.items.map((role, i) => (
        <Reveal key={role.id} delay={i * 55}>
          <Accordion.Item
            value={role.id}
            className="group/role border-b border-line"
          >
            <Accordion.Header>
              <Accordion.Trigger
                id={role.id}
                // Base UI wraps the trigger in an <h3>, whose base styles are
                // the condensed face at 600 with tightened tracking. That is
                // right for the role title and wrong for the summary and the
                // tags sitting beside it, so the body voice is restored here
                // and the title opts back into the heading one below.
                // Base UI wraps the trigger in an <h3>, whose base styles are
                // the condensed face at 600 with tightened tracking. That is
                // right for the role title and wrong for the summary and the
                // tags sitting beside it, so the body voice is restored here
                // and the title opts back into the heading one below.
                className="group/trigger flex w-full cursor-pointer flex-col gap-3 py-7 pr-2 text-left font-body font-normal tracking-normal text-wrap transition-[padding-left,background-color] duration-350 ease-sheet hover:bg-steel-100 hover:pl-3.5"
              >
                {/* Number, title and the toggle share one row at every width.
                    Letting them wrap put the toggle alone on a third line on a
                    phone, which read as an orphan rather than as a control. */}
                <span className="flex w-full items-center gap-4">
                  <span className="w-11 flex-none font-heading text-[13px] tracking-[0.18em] text-steel-500 transition-colors duration-350 group-hover/trigger:text-steel-700">
                    {role.n}
                  </span>
                  <Icon
                    name={role.icon}
                    size={19}
                    className="shrink-0 text-steel-600"
                  />
                  <span className="min-w-0 flex-1 font-heading text-[22px] leading-tight font-semibold tracking-[-0.01em] text-steel-900 sm:text-[25px]">
                    {role.title}
                  </span>

                  {/* A plus that becomes a minus: the rule the whole system is
                      drawn with, rather than a chevron borrowed from elsewhere. */}
                  <span
                    className="relative size-5 flex-none text-steel-600"
                    aria-hidden
                  >
                    <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-current" />
                    <span className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-current transition-transform duration-350 ease-sheet group-data-[panel-open]/trigger:scale-y-0" />
                  </span>
                </span>

                <span className="block sm:pl-[60px]">
                  <span className="block max-w-[62ch] text-[15px] leading-[1.65] text-ink-800">
                    {role.summary}
                  </span>
                  <span className="mt-3.5 flex flex-wrap gap-2">
                    <Tag>{role.team}</Tag>
                    <Tag variant="neutral">{role.type}</Tag>
                    <Tag variant="neutral">{role.location}</Tag>
                    <Tag variant="outline">{role.experience}</Tag>
                  </span>
                </span>
              </Accordion.Trigger>
            </Accordion.Header>

            <Accordion.Panel
              className="h-[var(--accordion-panel-height)] overflow-hidden transition-[height] duration-400 ease-sheet data-ending-style:h-0 data-starting-style:h-0"
              hiddenUntilFound
            >
              <div className="flex flex-wrap gap-x-10 gap-y-8 pt-1 pb-9 pl-0 sm:pl-[60px]">
                <div className="min-w-0 flex-[1_1_260px]">
                  <h4 className="mb-4 font-heading text-[12px] tracking-[0.2em] text-steel-700 uppercase">
                    What you&rsquo;ll do
                  </h4>
                  <ul className="flex flex-col gap-2.5">
                    {role.whatYouDo.map((point) => (
                      <Bullet key={point}>{point}</Bullet>
                    ))}
                  </ul>
                </div>

                <div className="min-w-0 flex-[1_1_260px]">
                  <h4 className="mb-4 font-heading text-[12px] tracking-[0.2em] text-steel-700 uppercase">
                    What we look for
                  </h4>
                  <ul className="flex flex-col gap-2.5">
                    {role.whatWeLookFor.map((point) => (
                      <Bullet key={point}>{point}</Bullet>
                    ))}
                  </ul>
                </div>

                <div className="flex-none self-start">
                  <ApplicationDialog
                    content={content}
                    role={role.id}
                    label="Apply for this role"
                    title={`Apply: ${role.title}`}
                  />
                </div>
              </div>
            </Accordion.Panel>
          </Accordion.Item>
        </Reveal>
      ))}
    </Accordion.Root>
  )
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-3 text-[15px] leading-[1.6] text-ink-800">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="mt-1 shrink-0 text-steel-500"
        aria-hidden
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
      {children}
    </li>
  )
}
