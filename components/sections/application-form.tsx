"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { Button } from "@/components/ds/button"
import { Frame } from "@/components/ds/frame"
import { Field, Input, Select, Textarea } from "@/components/ds/field"
import type { CareersContent, Role } from "@/lib/content-types"

/**
 * The job application form.
 *
 * Deliberately the twin of `EnquiryForm`: same status machine, same field-error
 * contract, same success and error states. A candidate and a client should not
 * meet two different standards of form on the same site.
 */

type Status = "idle" | "sending" | "sent" | "error"
type FieldErrors = Partial<Record<string, string>>

const EASE = [0.2, 0.7, 0.2, 1] as const

export function ApplicationForm({
  content,
  roles,
  role,
  bare = false,
}: {
  content: CareersContent["form"]
  roles: Role[]
  /** Preselects the opening, so someone applying from a card need not restate it. */
  role?: string | null
  /** Render without the blueprint frame, for hosts that draw their own. */
  bare?: boolean
}) {
  const reduce = useReducedMotion()
  const [status, setStatus] = React.useState<Status>("idle")
  const [errors, setErrors] = React.useState<FieldErrors>({})

  const defaultRole = roles.some((r) => r.id === role)
    ? role!
    : content.generalRole

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === "sending") return

    setStatus("sending")
    setErrors({})

    const data = Object.fromEntries(new FormData(event.currentTarget))

    try {
      const res = await fetch("/api/application", {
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
            <Field label="Name" htmlFor="ap-name" error={errors.name}>
              <Input
                id="ap-name"
                name="name"
                autoComplete="name"
                placeholder="Your name"
                required
                aria-invalid={!!errors.name}
              />
            </Field>
            <Field label="Email" htmlFor="ap-email" error={errors.email}>
              <Input
                id="ap-email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                required
                aria-invalid={!!errors.email}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Phone" htmlFor="ap-phone" error={errors.phone}>
              <Input
                id="ap-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder="+91"
                aria-invalid={!!errors.phone}
              />
            </Field>
            <Field label="Role" htmlFor="ap-role" error={errors.role}>
              <Select
                id="ap-role"
                name="role"
                defaultValue={defaultRole}
                aria-invalid={!!errors.role}
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
                <option value={content.generalRole}>
                  {content.generalRoleLabel}
                </option>
              </Select>
            </Field>
          </div>

          <Field
            label="CV or profile link"
            htmlFor="ap-link"
            error={errors.link}
            hint="A LinkedIn profile, a portfolio, or a link to your CV. Nothing to upload."
          >
            <Input
              id="ap-link"
              name="link"
              type="url"
              inputMode="url"
              placeholder="https://linkedin.com/in/…"
              aria-invalid={!!errors.link}
            />
          </Field>

          <Field
            label="Why this one?"
            htmlFor="ap-message"
            error={errors.message}
            hint="A few honest lines beat a cover letter. Tell us what you'd want to work on."
          >
            <Textarea
              id="ap-message"
              name="message"
              placeholder="I've spent two years running outbound for a SaaS team, and the part I liked most was…"
              aria-invalid={!!errors.message}
            />
          </Field>

          {/* Honeypot, a real person never fills this; bots usually do. */}
          <div aria-hidden className="absolute -left-[9999px]">
            <label htmlFor="ap-website">Website</label>
            <input
              id="ap-website"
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
