import "server-only"

import type { Application } from "@/app/api/application/route"
import { careers } from "@/lib/content"

export interface ApplicationMeta {
  submittedAt: string
  userAgent?: string
}

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * TODO, WIRE UP APPLICATION DELIVERY BEFORE LAUNCH
 *
 * Same state, and the same fix, as `lib/enquiry-delivery.ts`: a valid
 * application is validated, logged to the server console, and acknowledged.
 * Nothing reaches the founders yet.
 *
 * Wire both in the same sitting. Whichever transport you pick for enquiries,
 * use it here too and only the recipient and subject change:
 *
 *        const { Resend } = await import("resend")
 *        await new Resend(process.env.RESEND_API_KEY).emails.send({
 *          from: "AskShree site <careers@askshreesolutions.com>",
 *          to: ["princepasi060@gmail.com", "shubshinde77@gmail.com"],
 *          replyTo: application.email,
 *          subject: `Application, ${application.name} (${roleLabel(application.role)})`,
 *          text: formatApplication(application, meta),
 *        })
 *
 * Throw on failure, the route turns a thrown error into a 502 and the form
 * shows its error state, so a lost candidate is visible rather than silent.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export async function deliverApplication(
  application: Application,
  meta: ApplicationMeta
): Promise<void> {
  console.info("[application] received\n" + formatApplication(application, meta))
}

/** The human name for a role id, for subject lines and email bodies. */
export function roleLabel(id: string): string {
  if (id === careers.form.generalRole) return careers.form.generalRoleLabel
  return careers.roles.items.find((r) => r.id === id)?.title ?? id
}

/** Plain-text rendering, ready to drop into an email body or a log line. */
export function formatApplication(
  application: Application,
  meta: ApplicationMeta
): string {
  return [
    `Name:   ${application.name}`,
    `Email:  ${application.email}`,
    `Phone:  ${application.phone || "not given"}`,
    `Role:   ${roleLabel(application.role)}`,
    `Link:   ${application.link || "not given"}`,
    `When:   ${meta.submittedAt}`,
    "",
    application.message || "(no message)",
  ].join("\n")
}
