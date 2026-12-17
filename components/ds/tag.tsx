import { cn } from "@/lib/utils"

/** Small labels tinted from the accent ramp. Square, like everything else. */
export function Tag({
  children,
  variant = "accent",
  className,
}: {
  children: React.ReactNode
  variant?: "accent" | "outline" | "neutral" | "onDark"
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-none px-2.5 py-1 text-[11px] tracking-[0.02em] transition-colors duration-250 ease-sheet",
        variant === "accent" &&
          "bg-steel-100 text-steel-800 hover:bg-steel-200",
        variant === "outline" &&
          "border border-steel text-steel-700 hover:bg-steel-100",
        variant === "neutral" && "bg-paper-2 text-ink-800",
        variant === "onDark" &&
          "border border-steel-300/35 text-steel-200 hover:border-steel-300/70",
        className
      )}
    >
      {children}
    </span>
  )
}
