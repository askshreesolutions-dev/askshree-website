import { NextResponse } from "next/server"
import { z } from "zod"

import { contact } from "@/lib/content"
import { deliverEnquiry } from "@/lib/enquiry-delivery"

export const runtime = "nodejs"

const INTERESTS = contact.form.interests.map((i) => i.value) as [
  string,
  ...string[],
]

const EnquirySchema = z.object({
  name: z.string().trim().min(2, "Tell us who you are.").max(120),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  email: z.email("That doesn't look like a working email.").max(200),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  interest: z.enum(INTERESTS).catch(INTERESTS[INTERESTS.length - 1]),
  message: z.string().trim().max(4000).optional().or(z.literal("")),
  /** Honeypot. Anything here means a bot filled the hidden field. */
  website: z.string().max(0).optional().or(z.literal("")),
})

export type Enquiry = z.infer<typeof EnquirySchema>

export async function POST(request: Request) {
  let payload: unknown

  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ error: "Malformed request." }, { status: 400 })
  }

  const parsed = EnquirySchema.safeParse(payload)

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
    await deliverEnquiry(parsed.data, {
      submittedAt: new Date().toISOString(),
      userAgent: request.headers.get("user-agent") ?? undefined,
    })
  } catch (error) {
    console.error("[enquiry] delivery failed", error)
    return NextResponse.json(
      { error: "Could not deliver the enquiry." },
      { status: 502 }
    )
  }

  return NextResponse.json({ ok: true })
}
