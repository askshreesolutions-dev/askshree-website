"use client"

import * as React from "react"
import { Corners } from "@/components/ds/frame"
import { cn } from "@/lib/utils"

export interface PaletteOption {
  id: string
  name: string
  tag: string
  accentColor: string
  surfaceColor: string
  inkColor: string
}

export const PALETTES: PaletteOption[] = [
  {
    id: "default",
    name: "Classic Steel & Paper",
    tag: "Original Brand",
    accentColor: "#5980a6",
    surfaceColor: "#fbfaf8",
    inkColor: "#1c1e20",
  },
  {
    id: "sapphire",
    name: "Royal Sapphire",
    tag: "Vivid Corporate Blue",
    accentColor: "#2563eb",
    surfaceColor: "#f8fafc",
    inkColor: "#0f172a",
  },
  {
    id: "navy-gold",
    name: "Executive Navy & Gold",
    tag: "Prestige Wealth",
    accentColor: "#d97706",
    surfaceColor: "#faf8f5",
    inkColor: "#1c1917",
  },
  {
    id: "ocean",
    name: "Ocean Cyan & Ice",
    tag: "Tech & Innovation",
    accentColor: "#0284c7",
    surfaceColor: "#f4f9fb",
    inkColor: "#0f172a",
  },
  {
    id: "emerald",
    name: "Emerald Growth",
    tag: "Prosperity & Green",
    accentColor: "#16a34a",
    surfaceColor: "#f6fbf8",
    inkColor: "#0f1d17",
  },
  {
    id: "midnight",
    name: "Midnight Slate (Dark)",
    tag: "Sleek Dark Mode",
    accentColor: "#38bdf8",
    surfaceColor: "#0b1120",
    inkColor: "#f1f5f9",
  },
]

export function PaletteSwitcher() {
  const [open, setOpen] = React.useState(false)
  const [currentId, setCurrentId] = React.useState<string>("default")
  const dropdownRef = React.useRef<HTMLDivElement>(null)

  // Sync state from localStorage on mount
  React.useEffect(() => {
    const saved = localStorage.getItem("askshree_palette_theme")
    if (saved && PALETTES.some((p) => p.id === saved)) {
      setCurrentId(saved)
      if (saved === "default") {
        document.documentElement.removeAttribute("data-palette")
      } else {
        document.documentElement.setAttribute("data-palette", saved)
      }
    }
  }, [])

  // Close dropdown when clicking outside or pressing Escape
  React.useEffect(() => {
    if (!open) return
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }

    document.addEventListener("mousedown", handleClickOutside)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  const selectPalette = (id: string) => {
    setCurrentId(id)
    setOpen(false)
    if (id === "default") {
      document.documentElement.removeAttribute("data-palette")
      localStorage.removeItem("askshree_palette_theme")
    } else {
      document.documentElement.setAttribute("data-palette", id)
      localStorage.setItem("askshree_palette_theme", id)
    }
  }

  const activePalette = PALETTES.find((p) => p.id === currentId) || PALETTES[0]

  return (
    <div ref={dropdownRef} className="relative z-50 inline-block text-left">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="true"
        title="Switch color palette for client preview"
        className={cn(
          "bp group flex items-center gap-2 px-2.5 py-1.5 transition-all duration-200 cursor-pointer",
          "border-steel-400/40 bg-steel-100/50 hover:bg-steel-200/70 hover:border-steel-600/60",
          "text-steel-900 focus-visible:outline-none"
        )}
      >
        {/* Color Swatch Dots */}
        <span className="flex items-center -space-x-1">
          <span
            className="size-3.5 rounded-full border border-black/20 shadow-xs"
            style={{ backgroundColor: activePalette.accentColor }}
          />
          <span
            className="size-3.5 rounded-full border border-black/20 shadow-xs"
            style={{ backgroundColor: activePalette.surfaceColor }}
          />
        </span>

        {/* Label */}
        <span className="hidden font-heading text-[12px] font-semibold tracking-wider uppercase sm:inline-block">
          Theme: <span className="text-steel-700">{activePalette.name.split(" ")[0]}</span>
        </span>

        <span className="font-heading text-[11px] font-semibold tracking-wider uppercase sm:hidden">
          Theme
        </span>

        {/* Chevron */}
        <svg
          className={cn(
            "size-3.5 text-steel-700 transition-transform duration-200",
            open && "rotate-180"
          )}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        <Corners />
      </button>

      {/* Dropdown Menu */}
      {open && (
        <div className="bp absolute right-0 top-full mt-2 w-72 border border-line-strong bg-raised p-2 shadow-sheet-lg">
          {/* Header */}
          <div className="border-b border-line px-3 py-2">
            <span className="font-heading text-[10px] font-bold tracking-[0.2em] text-steel-700 uppercase">
              Client Demo • Color Palettes
            </span>
            <p className="text-[11px] text-ink-600">
              Select a palette to preview live across all sections
            </p>
          </div>

          {/* Options */}
          <div className="mt-1.5 flex flex-col gap-1 max-h-80 overflow-y-auto">
            {PALETTES.map((palette) => {
              const isSelected = palette.id === currentId
              return (
                <button
                  key={palette.id}
                  type="button"
                  onClick={() => selectPalette(palette.id)}
                  className={cn(
                    "flex items-center justify-between px-3 py-2.5 text-left transition-colors duration-150 cursor-pointer",
                    isSelected
                      ? "bg-steel-100/90 text-steel-900 border-l-2 border-steel-600"
                      : "hover:bg-steel-100/40 text-ink-800"
                  )}
                >
                  <div className="flex items-center gap-3">
                    {/* Swatch Preview */}
                    <div className="flex items-center -space-x-1.5 shrink-0">
                      <span
                        className="size-4 rounded-full border border-black/20 shadow-xs"
                        style={{ backgroundColor: palette.accentColor }}
                        title={`Accent: ${palette.accentColor}`}
                      />
                      <span
                        className="size-4 rounded-full border border-black/20 shadow-xs"
                        style={{ backgroundColor: palette.surfaceColor }}
                        title={`Surface: ${palette.surfaceColor}`}
                      />
                      <span
                        className="size-4 rounded-full border border-black/20 shadow-xs"
                        style={{ backgroundColor: palette.inkColor }}
                        title={`Ink: ${palette.inkColor}`}
                      />
                    </div>

                    {/* Text Info */}
                    <div className="flex flex-col">
                      <span className="font-heading text-[13px] font-semibold leading-tight text-ink-900">
                        {palette.name}
                      </span>
                      <span className="text-[11px] text-ink-600">{palette.tag}</span>
                    </div>
                  </div>

                  {/* Active Indicator */}
                  {isSelected && (
                    <svg
                      className="size-4 shrink-0 text-steel-700"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 24 24"
                    >
                      <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              )
            })}
          </div>

          <Corners />
        </div>
      )}
    </div>
  )
}
