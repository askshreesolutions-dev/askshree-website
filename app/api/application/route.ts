import { NextResponse } from "next/server"
import { z } from "zod"

import { careers } from "@/lib/content"
import { deliverApplication } from "@/lib/application-delivery"

export const runtime = "nodejs"

/**
 * Job applications, deliberately the same shape as `/api/enquiry`: same zod
 * validation, same honeypot, same field-error contract with the client, same
 * single delivery seam. Two forms that behave differently under failure is how
 * one of them quietly stops working.
 */

/**
 * The roles a submission may name. Anything else, including an opening that has
 * since been taken down, falls back to a general application rather than being
 * rejected, so a stale tab never costs us a candidate.
 */
const ROLES = [
  careers.form.generalRole,
  ...careers.roles.items.map((r) => r.id),
] as [string, ...string[]]

const ApplicationSchema = z.object({
  name: z.string().trim().min(2, "Tell us who you are.").max(120),
  email: z.email("That doesn't look like a working email.").max(200),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  role: z.enum(ROLES).catch(careers.form.generalRole),
  // A link rather than an upload: nothing here stores files yet, and a broken
  // upload loses the whole application. Optional, since not everyone has one.
  link: z
    .url("That doesn't look like a working link.")
    .max(500)
    .optional()
    .or(z.literal("")),
  message: z.string().trim().max(4000).optional().or(z.literal("")),
  /** Honeypot. Anything here means a bot filled the hidden field. */
  website: z.string().max(0).optional().or(z.literal("")),
})

export type Application = z.infer<typeof ApplicationSchema>

export async function POST(request: Request) {
  let payload: unknown

  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ error: "Malformed request." }, { status: 400 })
  }

  const parsed = ApplicationSchema.safeParse(payload)

  if (!parsed.success) {
    const flat = z.flattenError(parsed.error)

    // A tripped honeypot is a bot. Answer 200 so it doesn't learn to retry,
    // and drop the submission on the floor.
    if (flat.fieldErrors.website) {
      return NextResponse.json({ ok: true })
    }

    const fieldErrors = Object.fromEntries(
      Object.entries(flat.fieldErrors).map(([key, messages]) => [
        key,
        messages?.[0] ?? "Please check this field.",
      ])
    )

    return NextResponse.json({ fieldErrors }, { status: 400 })
  }

  try {
    await deliverApplication(parsed.data, {
      submittedAt: new Date().toISOString(),
      userAgent: request.headers.get("user-agent") ?? undefined,
    })
  } catch (error) {
    console.error("[application] delivery failed", error)
    return NextResponse.json(
      { error: "Could not deliver the application." },
      { status: 502 }
    )
  }

  return NextResponse.json({ ok: true })
}
