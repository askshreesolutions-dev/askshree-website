/**
 * Shapes for everything in `content/*.json`.
 *
 * These are the contract between the JSON files and the components. Keep them
 * in step with the JSON by hand, they are also the schema a future admin panel
 * would validate writes against.
 */

export type IconName = string

export interface Link {
  label: string
  href: string
  note?: string
}

export interface NavItem extends Link {
  children?: Link[]
}

export interface Founder {
  id: string
  initials: string
  name: string
  role: string
  phone: string
  phoneHref: string
  email: string
  linkedin: string
  shortBio: string
  bio: string
  quote: string
}

export interface SiteContent {
  name: string
  shortName: string
  tagline: string
  description: string
  url: string
  locale: string
  nav: NavItem[]
  contact: {
    generalEmail: string
    location: string
    responseTime: string
  }
  founders: Founder[]
  footer: {
    blurb: string
    columns: { heading: string; links: Link[] }[]
  }
}

export interface Meta {
  title: string
  description: string
}

export interface IconCard {
  icon: IconName
  title: string
  body: string
}

export interface Solution {
  id: string
  n: string
  icon: IconName
  title: string
  short: string
  body: string
  long: string
  points: string[]
  href?: string
  linkLabel?: string
}

export interface SolutionsContent {
  page: {
    kicker: string
    title: string
    intro: string
    metaTitle: string
    metaDescription: string
  }
  items: Solution[]
  ecosystem: {
    kicker: string
    title: string
    steps: { n: string; title: string; note: string }[]
  }
}

export interface Role {
  id: string
  n: string
  icon: IconName
  title: string
  team: string
  type: string
  location: string
  experience: string
  summary: string
  whatYouDo: string[]
  whatWeLookFor: string[]
}

export interface CareersContent {
  meta: Meta
  hero: {
    eyebrow: string
    title: string
    titleAccent: string
    body: string
    primaryCta: Link
    secondaryCta: Link
    stats: { value: string; label: string }[]
  }
  why: {
    kicker: string
    title: string
    intro: string
    items: IconCard[]
  }
  roles: {
    kicker: string
    title: string
    intro: string
    /** Shown instead of the list when `items` is empty. */
    empty: string
    items: Role[]
  }
  hiring: {
    kicker: string
    title: string
    intro: string
    steps: { n: string; title: string; note: string }[]
  }
  benefits: { kicker: string; title: string; items: string[] }
  form: {
    heading: string
    note: string
    /** Shown in the dialog, where `note` would only repeat what is above it. */
    dialogNote: string
    submitLabel: string
    /** The role value used when nobody picked a specific opening. */
    generalRole: string
    generalRoleLabel: string
    success: { title: string; body: string }
    error: { title: string; body: string }
  }
  cta: {
    kicker: string
    title: string
    body: string
    primaryCta: Link
    secondaryCta: Link
  }
}

export interface HomeContent {
  meta: Meta
  hero: {
    eyebrow: string
    title: string
    titleAccent: string
    body: string
    primaryCta: Link
    secondaryCta: Link
    proofPoints: string[]
  }
  ticker: { label: string }
  why: {
    kicker: string
    title: string
    intro: string
    items: IconCard[]
  }
  quote: { text: string; attribution: string }
  founders: {
    kicker: string
    title: string
    linkLabel: string
    linkHref: string
  }
  contact: { kicker: string; title: string; body: string }
}

export interface DashboardStat {
  label: string
  value: number
  format: "number" | "percent"
}

export interface CrmContent {
  meta: Meta
  hero: {
    eyebrow: string
    title: string
    titleAccent: string
    body: string
    primaryCta: Link
    secondaryCta: Link
    proofPoints: string[]
  }
  dashboard: {
    title: string
    badge: string
    footnote: string
    disclaimer: string
    stats: DashboardStat[]
    trend: { label: string; series: number[] }
    funnel: { label: string; stages: { name: string; value: number }[] }
  }
  problems: { kicker: string; title: string; items: IconCard[] }
  features: {
    kicker: string
    title: string
    intro: string
    items: IconCard[]
  }
  workflow: {
    kicker: string
    title: string
    steps: { n: string; name: string; note: string }[]
  }
  industries: {
    title: string
    linkLabel: string
    linkHref: string
    tags: string[]
    outlineTag: string
  }
  cta: {
    kicker: string
    title: string
    body: string
    primaryCta: Link
    secondaryCta: Link
  }
  testimonialId: string
}

export interface ErpContent {
  meta: Meta
  hero: CrmContent["hero"]
  dashboard: {
    title: string
    badge: string
    footnote: string
    disclaimer: string
    stats: DashboardStat[]
    trend: { label: string; series: number[] }
    breakdown: { label: string; segments: { name: string; value: number }[] }
  }
  problems: { kicker: string; title: string; items: IconCard[] }
  modules: {
    kicker: string
    title: string
    intro: string
    items: IconCard[]
  }
  verticals: {
    kicker: string
    title: string
    items: { icon: IconName; name: string; body: string }[]
  }
  caseStudy: {
    kicker: string
    client: string
    title: string
    subtitle: string
    industry: string
    columns: { heading: string; body?: string; items?: string[] }[]
    testimonialId: string
  }
  trustBar: { icon: IconName; label: string }[]
  cta: CrmContent["cta"]
}

export interface AboutContent {
  meta: Meta
  hero: {
    eyebrow: string
    title: string
    titleAccent: string
    body: string[]
  }
  sheet: {
    title: string
    rows: { n: string; title: string; note: string }[]
  }
  philosophy: { kicker: string; title: string; body: string[] }
  halves: {
    kicker: string
    title: string
    columns: {
      icon: IconName
      title: string
      tags: string[]
    }[]
  }
  founders: { kicker: string; title: string }
  thought: { kicker: string; title: string; body: string; cta: Link }
}

export interface IndustriesContent {
  page: {
    kicker: string
    title: string
    intro: string
    metaTitle: string
    metaDescription: string
  }
  items: { n: string; name: string; icon: IconName; note: string }[]
  emerging: {
    heading: string
    note: string
    items: { name: string; icon: IconName; note: string }[]
  }
  closing: { title: string; body: string }
}

export interface ContactContent {
  meta: Meta
  hero: { eyebrow: string; title: string; body: string }
  form: {
    heading: string
    note: string
    /** Shown in the dialog, where `note` would only repeat what is above it. */
    dialogNote: string
    submitLabel: string
    interests: { value: string; label: string }[]
    success: { title: string; body: string }
    error: { title: string; body: string }
  }
  aside: { heading: string; note: string }
  expectations: {
    heading: string
    steps: { n: string; title: string; note: string }[]
  }
}

export interface Testimonial {
  id: string
  client: string
  industry: string
  service: string
  tags: string[]
  quote: string
  pullQuote: string
}

export interface TestimonialsContent {
  kicker: string
  title: string
  intro: string
  items: Testimonial[]
}
