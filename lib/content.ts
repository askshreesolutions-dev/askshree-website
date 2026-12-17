/**
 * Content layer.
 *
 * Every piece of copy on the site lives in `content/*.json` and is read through
 * this module. Nothing imports the JSON directly, so when the v2 admin panel
 * needs to serve edited content from a store instead of the bundle, only the
 * bodies of the getters below change, and the shapes stay identical.
 */

import aboutJson from "@/content/about.json"
import careersJson from "@/content/careers.json"
import contactJson from "@/content/contact.json"
import crmJson from "@/content/crm.json"
import erpJson from "@/content/erp.json"
import homeJson from "@/content/home.json"
import industriesJson from "@/content/industries.json"
import siteJson from "@/content/site.json"
import solutionsJson from "@/content/solutions.json"

import type {
  AboutContent,
  CareersContent,
  ContactContent,
  CrmContent,
  ErpContent,
  HomeContent,
  IndustriesContent,
  SiteContent,
  SolutionsContent,
  Testimonial,
  TestimonialsContent,
} from "./content-types"

import testimonialsJson from "@/content/testimonials.json"

export const site = siteJson as SiteContent
export const home = homeJson as HomeContent
export const solutions = solutionsJson as SolutionsContent
export const crm = crmJson as CrmContent
export const erp = erpJson as ErpContent
export const about = aboutJson as AboutContent
export const careers = careersJson as CareersContent
export const industries = industriesJson as IndustriesContent
export const contact = contactJson as ContactContent
export const testimonials = testimonialsJson as TestimonialsContent

/** Look up one testimonial by id, used where a page pins a specific story. */
export function getTestimonial(id: string): Testimonial | undefined {
  return testimonials.items.find((t) => t.id === id)
}

/** A solution by id, for cross-linking between the index and the detail pages. */
export function getSolution(id: string) {
  return solutions.items.find((s) => s.id === id)
}

/** One open role by id, used to preselect it when applying from its card. */
export function getRole(id: string) {
  return careers.roles.items.find((r) => r.id === id)
}

export * from "./content-types"
