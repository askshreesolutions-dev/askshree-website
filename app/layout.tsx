import type { Metadata, Viewport } from "next"
import { Barlow, Barlow_Condensed } from "next/font/google"

import "./globals.css"

import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { SmoothScroll } from "@/components/layout/smooth-scroll"
import { site } from "@/lib/content"
import { SITE_THEME, THEME_COLOR } from "@/lib/theme"
import { cn } from "@/lib/utils"

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-barlow",
  display: "swap",
})

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-barlow-condensed",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} · ${site.tagline}`,
    template: `%s · ${site.shortName} Solutions`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "CRM solutions India",
    "custom ERP development",
    "lead generation",
    "sales development",
    "workflow automation",
    "AI solutions for business",
    "business growth consulting",
  ],
  authors: site.founders.map((f) => ({ name: f.name, url: f.linkedin })),
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: site.locale,
    url: site.url,
    title: `${site.name} · ${site.tagline}`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} · ${site.tagline}`,
    description: site.description,
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: THEME_COLOR[SITE_THEME],
  colorScheme: SITE_THEME,
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-IN"
      data-theme={SITE_THEME}
      className={cn(
        barlow.variable,
        barlowCondensed.variable,
        "antialiased",
        SITE_THEME === "dark" && "dark"
      )}
      // The theme toggle (when enabled) rewrites these attributes on the client.
      suppressHydrationWarning
    >
      <body className="paper-grain">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-200 focus:border focus:border-steel focus:bg-raised focus:px-4 focus:py-2 focus:font-heading focus:text-[13px] focus:tracking-[0.1em] focus:uppercase"
        >
          Skip to content
        </a>
        <SmoothScroll />
        <SiteHeader site={site} />
        <main id="main">{children}</main>
        <SiteFooter site={site} />
      </body>
    </html>
  )
}
