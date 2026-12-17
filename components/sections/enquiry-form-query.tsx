"use client"

import { useSearchParams } from "next/navigation"

import { EnquiryForm } from "@/components/sections/enquiry-form"
import type { ContactContent } from "@/lib/content-types"

/**
 * The contact page's form, preselected from the query string.
 *
 * `useSearchParams` lives here rather than in EnquiryForm so the form itself
 * stays usable inside the dialog, where there is no query string to read and a
 * Suspense boundary would be needless ceremony.
 */
export function EnquiryFormWithQuery({
  content,
}: {
  content: ContactContent["form"]
}) {
  const interest = useSearchParams().get("interest")
  return <EnquiryForm content={content} interest={interest} />
}
