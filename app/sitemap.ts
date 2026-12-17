import type { MetadataRoute } from "next"

import { site } from "@/lib/content"

const ROUTES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/solutions", priority: 0.9 },
  { path: "/solutions/crm", priority: 0.9 },
  { path: "/solutions/erp", priority: 0.9 },
  { path: "/industries", priority: 0.7 },
  { path: "/about", priority: 0.7 },
  { path: "/careers", priority: 0.6 },
  { path: "/contact", priority: 0.8 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()

  return ROUTES.map(({ path, priority }) => ({
    url: new URL(path, site.url).toString(),
    lastModified,
    changeFrequency: "monthly",
    priority,
  }))
}
