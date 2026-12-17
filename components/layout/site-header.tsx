"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react"

import { Corners } from "@/components/ds/frame"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { SHOW_THEME_TOGGLE } from "@/lib/theme"
import type { NavItem, SiteContent } from "@/lib/content-types"
import { cn } from "@/lib/utils"

const EASE = [0.2, 0.7, 0.2, 1] as const

export function SiteHeader({ site }: { site: SiteContent }) {
  const pathname = usePathname()
  const reduce = useReducedMotion()
  const [scrolled, setScrolled] = React.useState(false)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [lastPath, setLastPath] = React.useState(pathname)

  // Close the drawer when the route changes. Adjusting state during render is
  // React's own answer here, an effect would cost an extra committed frame
  // with the menu still covering the page it just navigated to.
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setMenuOpen(false)
  }

  // The progress rule is driven by a motion value straight onto the compositor.
  // Setting React state per scroll event re-rendered this whole subtree, nav,
  // brand and all, on every frame of every scroll, which was the single
  // biggest source of the jank.
  const { scrollY, scrollYProgress } = useScroll()

  // The condensed state is a boolean, so it only commits when it actually flips.
  useMotionValueEvent(scrollY, "change", (y) => {
    const next = y > 8
    setScrolled((prev) => (prev === next ? prev : next))
  })

  // Lock the page behind the drawer while it is open.
  React.useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [menuOpen])

  React.useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [menuOpen])

  return (
    <header
      className={cn(
        "sticky top-0 z-100 border-b transition-[background-color,border-color,box-shadow] duration-300 ease-sheet",
        // The blur is only paid for once the page is actually behind the bar.
        // At rest the header sits on plain paper and needs no backdrop pass.
        scrolled
          ? "border-line bg-paper/88 shadow-sheet-sm backdrop-blur-md"
          : "border-transparent bg-paper"
      )}
    >
      <motion.div
        className="h-0.5 origin-left bg-steel"
        style={{ scaleX: scrollYProgress }}
        aria-hidden
      />

      <div className="shell flex h-[70px] items-center gap-4 sm:gap-5">
        <Brand site={site} />

        {/* Hidden while the site is dark only, flip SHOW_THEME_TOGGLE in lib/theme.ts. */}
        {SHOW_THEME_TOGGLE && (
          <div className="ml-auto flex items-center gap-4 lg:ml-6">
            <ThemeToggle />
          </div>
        )}

        <nav className="ml-auto hidden items-center gap-8 lg:flex">
          {site.nav.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className={cn(
            "relative -mr-1 flex size-10 shrink-0 cursor-pointer items-center justify-center text-steel-900 lg:hidden",
            !SHOW_THEME_TOGGLE && "ml-auto"
          )}
        >
          <span className="flex w-5 flex-col gap-[5px]">
            <span
              className={cn(
                "h-px w-full bg-current transition-transform duration-300 ease-sheet",
                menuOpen && "translate-y-[6px] rotate-45"
              )}
            />
            <span
              className={cn(
                "h-px w-full bg-current transition-opacity duration-200",
                menuOpen && "opacity-0"
              )}
            />
            <span
              className={cn(
                "h-px w-full bg-current transition-transform duration-300 ease-sheet",
                menuOpen && "-translate-y-[6px] -rotate-45"
              )}
            />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <MobileMenu
            site={site}
            pathname={pathname}
            reduce={!!reduce}
            onNavigate={() => setMenuOpen(false)}
          />
        )}
      </AnimatePresence>
    </header>
  )
}

function Brand({ site }: { site: SiteContent }) {
  return (
    <Link
      href="/"
      className="group/brand flex items-center gap-3"
      aria-label={`${site.name}, home`}
    >
      <Image
        src="/brand/mark.png"
        alt=""
        width={187}
        height={144}
        sizes="47px"
        priority
        className="h-9 w-auto transition-transform duration-500 ease-sheet group-hover/brand:-translate-y-0.5 group-hover/brand:scale-105"
      />
      <span className="flex flex-col gap-1 leading-none">
        <span className="font-heading text-[21px] font-bold tracking-[0.01em] text-steel-900">
          ASKSHREE
        </span>
        <span className="font-heading text-[9px] tracking-[0.4em] text-steel-700">
          SOLUTIONS
        </span>
      </span>
    </Link>
  )
}

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active =
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)

  if (!item.children?.length) {
    return (
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative py-2 font-heading text-[15px] tracking-[0.04em] uppercase transition-colors duration-250 ease-sheet",
          "after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-right after:scale-x-0 after:bg-steel after:transition-transform after:duration-300 after:ease-sheet hover:after:origin-left hover:after:scale-x-100",
          active
            ? "text-steel-800 after:origin-left after:scale-x-100"
            : "text-ink-800 hover:text-steel-700"
        )}
      >
        {item.label}
      </Link>
    )
  }

  return (
    <div className="group/menu relative">
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex items-center gap-1.5 py-2 font-heading text-[15px] tracking-[0.04em] uppercase transition-colors duration-250 ease-sheet",
          active
            ? "text-steel-800"
            : "text-ink-800 group-hover/menu:text-steel-700"
        )}
      >
        {item.label}
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-transform duration-300 ease-sheet group-hover/menu:rotate-180"
          aria-hidden
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </Link>

      {/* CSS-driven so the panel needs no state and no outside-click handler.
          The padded spacer keeps the pointer inside the group on the way down. */}
      <div className="pointer-events-none absolute top-full left-1/2 w-[290px] -translate-x-1/2 pt-3 opacity-0 transition-[opacity,transform] duration-250 ease-sheet group-focus-within/menu:pointer-events-auto group-focus-within/menu:opacity-100 group-hover/menu:pointer-events-auto group-hover/menu:opacity-100 [&]:translate-y-1 group-hover/menu:[&]:translate-y-0">
        <div className="relative border border-line bg-raised p-1.5 shadow-sheet-lg">
          {item.children.map((child) => (
            <Link
              key={child.href + child.label}
              href={child.href}
              className="block px-3.5 py-3 transition-colors duration-200 hover:bg-steel-100"
            >
              <span className="block font-heading text-[15px] tracking-[0.02em] text-steel-900">
                {child.label}
              </span>
              {child.note && (
                <span className="mt-0.5 block text-[12.5px] leading-snug text-ink-700">
                  {child.note}
                </span>
              )}
            </Link>
          ))}
          <Corners />
        </div>
      </div>
    </div>
  )
}

function MobileMenu({
  site,
  pathname,
  reduce,
  onNavigate,
}: {
  site: SiteContent
  pathname: string
  reduce: boolean
  onNavigate: () => void
}) {
  // Flatten to one list, but keep the top-level numbering intact, the sheet
  // numbers index the sections, not every row on screen.
  const links = site.nav.flatMap((item, i) => [
    { ...item, n: String(i + 1).padStart(2, "0") },
    ...(item.children ?? []).map((c) => ({ ...c, indent: true })),
  ]) as (NavItem & { indent?: boolean; n?: string })[]

  return (
    <motion.div
      key="mobile-menu"
      initial={reduce ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease: EASE }}
      className="absolute inset-x-0 top-full h-[calc(100dvh-70px)] overflow-y-auto border-b border-line bg-paper lg:hidden"
    >
      <div className="bp-grid absolute inset-0 opacity-40" aria-hidden />
      <nav className="shell relative flex min-h-full flex-col py-4">
        {links.map((item, i) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href)
          return (
            <motion.div
              key={`${item.href}-${item.label}`}
              initial={reduce ? false : { opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.03 * i, duration: 0.35, ease: EASE }}
            >
              <Link
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-baseline justify-between border-b border-line py-4 font-heading tracking-[0.04em] uppercase transition-colors",
                  item.indent
                    ? "pl-5 text-[15px] text-ink-700"
                    : "text-[19px] text-steel-900",
                  active && "text-steel-700"
                )}
              >
                {item.label}
                {item.n && (
                  <span className="font-heading text-[11px] tracking-[0.2em] text-steel-500">
                    {item.n}
                  </span>
                )}
              </Link>
            </motion.div>
          )
        })}

        <div className="mt-auto flex flex-wrap gap-x-6 gap-y-2 py-6 text-[13.5px] text-ink-700">
          {site.founders.map((f) => (
            <a
              key={f.id}
              href={f.phoneHref}
              className="transition-colors hover:text-steel-700"
            >
              {f.phone}
            </a>
          ))}
        </div>
      </nav>
    </motion.div>
  )
}
