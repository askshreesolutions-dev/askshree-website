import "server-only"

import type { Enquiry } from "@/app/api/enquiry/route"

export interface EnquiryMeta {
  submittedAt: string
  userAgent?: string
}

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * TODO, WIRE UP ENQUIRY DELIVERY BEFORE LAUNCH
 *
 * Right now a valid submission is validated, logged to the server console, and
 * acknowledged. Nothing reaches the founders. This is the single place to fix
 * that: the route handler, the form and the success state all stay as they are.
 *
 * Pick one and replace the body of `deliverEnquiry`:
 *
 *   1. Email, Resend (recommended)
 *        npm i resend
 *        RESEND_API_KEY=…  and a verified sending domain
 *
 *        const { Resend } = await import("resend")
 *        await new Resend(process.env.RESEND_API_KEY).emails.send({
 *          from: "AskShree site <enquiries@askshreesolutions.com>",
 *          to: ["princepasi060@gmail.com", "shubshinde77@gmail.com"],
 *          replyTo: enquiry.email,
 *          subject: `Enquiry, ${enquiry.name}${enquiry.company ? ` (${enquiry.company})` : ""}`,
 *          text: formatEnquiry(enquiry, meta),
 *        })
 *
 *   2. A webhook, Google Sheets via Apps Script, Zapier, Make, or their CRM
 *        ENQUIRY_WEBHOOK_URL=…
 *
 *        await fetch(process.env.ENQUIRY_WEBHOOK_URL!, {
 *          method: "POST",
 *          headers: { "Content-Type": "application/json" },
 *          body: JSON.stringify({ ...enquiry, ...meta }),
 *        })
 *
 * Throw on failure, the route turns a thrown error into a 502 and the form
 * shows its error state, so a lost lead is visible rather than silent.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export async function deliverEnquiry(
  enquiry: Enquiry,
  meta: EnquiryMeta
): Promise<void> {
  console.info("[enquiry] received\n" + formatEnquiry(enquiry, meta))
}

/** Plain-text rendering, ready to drop into an email body or a log line. */
export function formatEnquiry(enquiry: Enquiry, meta: EnquiryMeta): string {
  return [
    `Name:     ${enquiry.name}`,
    `Company:  ${enquiry.company || "not given"}`,
    `Email:    ${enquiry.email}`,
    `Phone:    ${enquiry.phone || "not given"}`,
    `Interest: ${enquiry.interest}`,
    `When:     ${meta.submittedAt}`,
    "",
    enquiry.message || "(no message)",
  ].join("\n")
}
