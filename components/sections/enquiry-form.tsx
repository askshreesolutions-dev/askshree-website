"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { Button } from "@/components/ds/button"
import { Frame } from "@/components/ds/frame"
import { Field, Input, Select, Textarea } from "@/components/ds/field"
import type { ContactContent } from "@/lib/content-types"

type Status = "idle" | "sending" | "sent" | "error"
type FieldErrors = Partial<Record<string, string>>

const EASE = [0.2, 0.7, 0.2, 1] as const

export function EnquiryForm({
  content,
  interest,
  bare = false,
}: {
  content: ContactContent["form"]
  /** Preselects the enquiry type, so a CRM or ERP visitor need not restate it. */
  interest?: string | null
  /** Render without the blueprint frame, for hosts that draw their own. */
  bare?: boolean
}) {
  const reduce = useReducedMotion()
  const [status, setStatus] = React.useState<Status>("idle")
  const [errors, setErrors] = React.useState<FieldErrors>({})

  const defaultInterest = content.interests.some((i) => i.value === interest)
    ? interest!
    : content.interests[content.interests.length - 1].value

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === "sending") return

    setStatus("sending")
    setErrors({})

    const data = Object.fromEntries(new FormData(event.currentTarget))

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (res.ok) {
        setStatus("sent")
        return
      }

      const body = (await res.json().catch(() => null)) as {
        fieldErrors?: FieldErrors
      } | null

      if (res.status === 400 && body?.fieldErrors) {
        setErrors(body.fieldErrors)
        setStatus("idle")
        return
      }

      setStatus("error")
    } catch {
      setStatus("error")
    }
  }

  const body = (
    <AnimatePresence mode="wait" initial={false}>
      {status === "sent" ? (
        <motion.div
          key="sent"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="flex flex-col items-start gap-4 py-6"
        >
          <svg
            width="34"
            height="34"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-steel-600"
            aria-hidden
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <h3 className="font-heading text-[26px] text-steel-900">
            {content.success.title}
          </h3>
          <p className="text-[15px] leading-relaxed text-ink-800">
            {content.success.body}
          </p>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          onSubmit={onSubmit}
          noValidate
          initial={false}
          className="grid gap-4"
        >
          {/* In the dialog the modal already carries a title, so the form's own
              heading would only repeat it. */}
          {bare ? (
            <p className="text-[13.5px] text-ink-700">{content.note}</p>
          ) : (
            <div>
              <h3 className="font-heading text-[22px] tracking-[0.01em] text-steel-900">
                {content.heading}
              </h3>
              <p className="mt-1 text-[13.5px] text-ink-700">{content.note}</p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" htmlFor="name" error={errors.name}>
              <Input
                id="name"
                name="name"
                autoComplete="name"
                placeholder="Your name"
                required
                aria-invalid={!!errors.name}
              />
            </Field>
            <Field label="Company" htmlFor="company" error={errors.company}>
              <Input
                id="company"
                name="company"
                autoComplete="organization"
                placeholder="Business name"
                aria-invalid={!!errors.company}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Work email" htmlFor="email" error={errors.email}>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="you@company.in"
                required
                aria-invalid={!!errors.email}
              />
            </Field>
            <Field label="Phone" htmlFor="phone" error={errors.phone}>
              <Input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder="+91"
                aria-invalid={!!errors.phone}
              />
            </Field>
          </div>

          <Field
            label="What do you need?"
            htmlFor="interest"
            error={errors.interest}
          >
            <Select
              id="interest"
              name="interest"
              defaultValue={defaultInterest}
              aria-invalid={!!errors.interest}
            >
              {content.interests.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="A little context"
            htmlFor="message"
            error={errors.message}
            hint="Where things break today, and what you'd like instead."
          >
            <Textarea
              id="message"
              name="message"
              placeholder="We're tracking 200 leads a month in three spreadsheets…"
              aria-invalid={!!errors.message}
            />
          </Field>

          {/* Honeypot, a real person never fills this; bots usually do. */}
          <div aria-hidden className="absolute -left-[9999px]">
            <label htmlFor="website">Website</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-3">
            <Button type="submit" size="lg" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : content.submitLabel}
            </Button>

            {status === "error" && (
              <p
                role="alert"
                className="text-[13.5px] leading-snug text-[#a4443a]"
              >
                <strong className="font-semibold">{content.error.title}</strong>{" "}
                {content.error.body}
              </p>
            )}
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  )

  if (bare) return body

  return <Frame className="bg-steel-100 p-7 md:p-8">{body}</Frame>
}
