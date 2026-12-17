"use client"

import * as React from "react"
import { Corners } from "@/components/ds/frame"
import { SITE_THEME } from "@/lib/theme"
import { cn } from "@/lib/utils"

export function ThemeToggle() {
  const [theme, setTheme] = React.useState<"light" | "dark">(SITE_THEME)
  const [mounted, setMounted] = React.useState(false)

  // Sync theme preference on mount
  React.useEffect(() => {
    setMounted(true)

    // Clean up any legacy palette storage
    localStorage.removeItem("askshree_palette_theme")
    document.documentElement.removeAttribute("data-palette")

    const saved = localStorage.getItem("askshree_theme")
    const initial = saved === "light" || saved === "dark" ? saved : SITE_THEME
    if (initial === "dark") {
      setTheme("dark")
      document.documentElement.setAttribute("data-theme", "dark")
      document.documentElement.classList.add("dark")
    } else {
      setTheme("light")
      document.documentElement.setAttribute("data-theme", "light")
      document.documentElement.classList.remove("dark")
    }
  }, [])

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light"
    setTheme(nextTheme)

    if (nextTheme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark")
      document.documentElement.classList.add("dark")
      localStorage.setItem("askshree_theme", "dark")
    } else {
      document.documentElement.setAttribute("data-theme", "light")
      document.documentElement.classList.remove("dark")
      localStorage.setItem("askshree_theme", "light")
    }
  }

  // Prevent flash before mounted
  const isDark = mounted && theme === "dark"

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to Light Theme" : "Switch to Dark Theme"}
      className={cn(
        "bp group flex items-center gap-2 px-2.5 py-1.5 transition-all duration-200 cursor-pointer select-none",
        "border-steel-400/40 bg-steel-100/50 hover:bg-steel-200/70 hover:border-steel-600/60",
        "text-steel-900 focus-visible:outline-none"
      )}
    >
      {/* Icon */}
      <span className="relative flex size-4 items-center justify-center text-steel-700 transition-transform duration-300 group-hover:scale-110">
        {isDark ? (
          /* Sun Icon for switching to light */
          <svg
            className="size-4 text-amber-400"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          /* Moon Icon for switching to dark */
          <svg
            className="size-4 text-steel-700"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>

      {/* Label */}
      <span className="font-heading text-[12px] font-semibold tracking-wider uppercase text-steel-800">
        {isDark ? "Dark" : "Light"}
      </span>

      <Corners />
    </button>
  )
}
