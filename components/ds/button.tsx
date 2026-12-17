import Link from "next/link"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Corners } from "./frame"

/**
 * Actions in the system's voice: square, condensed, letterspaced uppercase.
 * The solid accent `primary` is the one filled object on an otherwise
 * line-drawn page, and, like every framed element, it keeps its corner marks.
 */
export const buttonVariants = cva(
  "group/btn relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-none border font-heading font-semibold tracking-[0.06em] whitespace-nowrap uppercase transition-[background-color,border-color,color,transform,box-shadow] duration-250 ease-sheet select-none disabled:pointer-events-none disabled:opacity-45 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "border-steel bg-steel text-paper hover:-translate-y-0.5 hover:bg-steel-600 hover:shadow-sheet active:translate-y-0 active:bg-steel-700",
        secondary:
          "border-line bg-transparent text-ink hover:border-steel hover:bg-steel-100/70 active:bg-steel-100",
        solid:
          "border-steel-900 bg-steel-900 text-paper hover:-translate-y-0.5 hover:bg-steel-800 hover:shadow-sheet active:translate-y-0",
        onDark:
          "border-steel-300/45 bg-transparent text-paper hover:border-steel-300 hover:bg-steel-300/12",
        ghost:
          "border-transparent bg-transparent px-1 text-steel-700 hover:text-steel-900",
      },
      size: {
        sm: "px-4 py-2.5 text-[13px]",
        md: "px-5 py-3 text-[14px]",
        lg: "px-6 py-[15px] text-[15px]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
)

type ButtonBaseProps = VariantProps<typeof buttonVariants> & {
  className?: string
  children: React.ReactNode
  /** Draw the blueprint registration marks. On by default for filled variants. */
  framed?: boolean
}

type ButtonProps = ButtonBaseProps &
  (
    | ({ href: string } & Omit<
        React.ComponentPropsWithoutRef<typeof Link>,
        "href" | "className" | "children"
      >)
    | ({ href?: undefined } & Omit<
        React.ButtonHTMLAttributes<HTMLButtonElement>,
        "className" | "children"
      >)
  )

export function Button({
  className,
  variant = "primary",
  size = "md",
  framed,
  children,
  ...props
}: ButtonProps) {
  const showCorners = framed ?? (variant === "primary" || variant === "solid")

  const content = (
    <>
      {children}
      {showCorners && <Corners />}
    </>
  )

  const classes = cn(buttonVariants({ variant, size }), className)

  if (typeof props.href === "string") {
    const { href, ...rest } = props as { href: string }
    return (
      <Link href={href} className={classes} {...rest}>
        {content}
      </Link>
    )
  }

  return (
    <button
      className={classes}
      {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {content}
    </button>
  )
}

/**
 * The quieter text action, an underlined label whose arrow slides out and
 * whose gap opens on hover.
 */
export function ArrowLink({
  href,
  children,
  className,
  onDark = false,
}: {
  href: string
  children: React.ReactNode
  className?: string
  onDark?: boolean
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group/arrow inline-flex items-center gap-2 border-b pb-1.5 font-heading text-[13px] tracking-[0.14em] uppercase transition-colors duration-250 ease-sheet",
        onDark
          ? "border-steel-300/50 text-steel-200 hover:border-steel-200 hover:text-paper"
          : "border-steel-400 text-steel-700 hover:border-steel-700 hover:text-steel-900",
        className
      )}
    >
      {children}
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-transform duration-250 ease-sheet group-hover/arrow:translate-x-1.5"
        aria-hidden
      >
        <path d="M5 12h14M12 5l7 7-7 7" />
      </svg>
    </Link>
  )
}
