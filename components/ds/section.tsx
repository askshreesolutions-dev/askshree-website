import { cn } from "@/lib/utils"

type Ground = "paper" | "tint" | "raised" | "dark" | "gradient"

const GROUNDS: Record<Ground, string> = {
  /** The default drafting sheet. */
  paper: "bg-paper text-ink",
  /** A cool steel wash, used to separate adjacent light sections. */
  tint: "bg-steel-100 text-ink",
  /** Pure stock, for bands that should read as a sheet laid on the page. */
  raised: "bg-raised text-ink",
  /** The one reversed field: steel as ground, type in paper. */
  dark: "bg-steel-900 text-paper",
  /** A wash fading back into the sheet. */
  gradient: "bg-gradient-to-b from-steel-100 to-paper text-ink",
}

export function Section({
  id,
  ground = "paper",
  bordered = true,
  className,
  containerClassName,
  narrow = false,
  children,
}: {
  id?: string
  ground?: Ground
  /** Hairline rule under the section, the system's default separator. */
  bordered?: boolean
  className?: string
  containerClassName?: string
  narrow?: boolean
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      className={cn(
        "relative py-20 md:py-26",
        GROUNDS[ground],
        bordered && (ground === "dark" ? "" : "border-b border-line"),
        className
      )}
    >
      <div
        className={cn(
          "relative",
          narrow ? "shell-narrow" : "shell",
          containerClassName
        )}
      >
        {children}
      </div>
    </section>
  )
}

/**
 * The standard section opener: a letterspaced kicker over a condensed
 * headline, optionally with a trailing paragraph or action on the right.
 */
export function SectionHeading({
  kicker,
  title,
  intro,
  aside,
  align = "start",
  onDark = false,
  className,
}: {
  kicker?: string
  title: string
  intro?: string
  aside?: React.ReactNode
  align?: "start" | "center"
  onDark?: boolean
  className?: string
}) {
  const centered = align === "center"

  return (
    <div
      className={cn(
        "flex flex-wrap gap-6",
        centered
          ? "flex-col items-center text-center"
          : "items-end justify-between",
        className
      )}
    >
      <div className={cn(centered && "max-w-3xl")}>
        {kicker && (
          <span className={cn("kicker", onDark && "text-steel-300")}>
            {kicker}
          </span>
        )}
        <h2
          className={cn(
            "mt-4 text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.02] font-bold tracking-[-0.022em]",
            onDark ? "text-paper" : "text-steel-900"
          )}
        >
          {renderTitle(title)}
        </h2>
        {intro && centered && (
          <p
            className={cn(
              "mx-auto mt-5 max-w-2xl text-base leading-relaxed",
              onDark ? "text-steel-200" : "text-ink-800"
            )}
          >
            {intro}
          </p>
        )}
      </div>

      {!centered && (intro || aside) && (
        <div className="max-w-[34ch]">
          {intro && (
            <p
              className={cn(
                "text-base leading-relaxed",
                onDark ? "text-steel-200" : "text-ink-800"
              )}
            >
              {intro}
            </p>
          )}
          {aside}
        </div>
      )}
    </div>
  )
}

/** Titles carry their own line breaks in the JSON, as `\n`. */
export function renderTitle(title: string) {
  const lines = title.split("\n")
  return lines.map((line, i) => (
    <span key={i} className="block">
      {line}
    </span>
  ))
}
