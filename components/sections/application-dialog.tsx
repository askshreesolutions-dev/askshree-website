"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"

import { buttonVariants } from "@/components/ds/button"
import { Corners } from "@/components/ds/frame"
import { ApplicationForm } from "@/components/sections/application-form"
import type { CareersContent } from "@/lib/content-types"
import { cn } from "@/lib/utils"

/**
 * The application form as a modal, opened from a role card.
 *
 * Same reasoning as the enquiry dialog: applying from the card keeps the
 * candidate on the list they were reading, with the role they clicked already
 * filled in, rather than sending them to a separate page to restate it.
 */
export function ApplicationDialog({
  content,
  label,
  role,
  title,
  variant = "primary",
  size = "md",
  className,
}: {
  content: CareersContent
  label: string
  /** Preselects the opening when launched from its card. */
  role?: string
  /** Overrides the dialog heading, so a role card names the role. */
  title?: string
  variant?: "primary" | "secondary" | "onDark"
  size?: "sm" | "md" | "lg"
  className?: string
}) {
  const framed = variant === "primary"

  return (
    <Dialog.Root>
      <Dialog.Trigger
        className={cn(buttonVariants({ variant, size }), className)}
      >
        {label}
        {framed && <Corners />}
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-200 bg-steel-900/45 backdrop-blur-[3px] transition-opacity duration-300 ease-sheet data-open:opacity-100 data-closed:opacity-0" />

        {/* The popup itself never scrolls, so its registration marks (which hang
            6px outside the border) survive. The inner panel takes the overflow. */}
        <Dialog.Popup
          className={cn(
            "fixed top-1/2 left-1/2 z-200 w-[min(38rem,calc(100vw-2.5rem))] max-w-none -translate-x-1/2 -translate-y-1/2",
            "rounded-none border border-line bg-paper shadow-sheet-lg focus-visible:outline-none",
            "transition-[opacity,transform] duration-300 ease-sheet",
            "data-closed:translate-y-[calc(-50%+8px)] data-closed:opacity-0",
            "data-open:translate-y-[-50%] data-open:opacity-100"
          )}
        >
          <div className="relative max-h-[calc(100dvh-3rem)] overflow-y-auto p-6 sm:p-8">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <Dialog.Title className="font-heading text-[26px] leading-tight font-semibold text-steel-900">
                  {title ?? content.form.heading}
                </Dialog.Title>
                <Dialog.Description className="mt-2 max-w-[46ch] text-[14.5px] leading-relaxed text-ink-800">
                  {content.form.dialogNote}
                </Dialog.Description>
              </div>

              <Dialog.Close
                aria-label="Close"
                className="-mt-1 -mr-1 flex size-9 shrink-0 cursor-pointer items-center justify-center border border-transparent text-ink-700 transition-colors duration-200 hover:border-line hover:text-steel-900"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </Dialog.Close>
            </div>

            <ApplicationForm
              content={content.form}
              roles={content.roles.items}
              role={role}
              bare
            />
          </div>
          <Corners />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
