import { cn } from "@/lib/utils"

/** A polymorphic tag that still accepts className and children under TS. */
type Poly = React.ComponentType<{
  className?: string
  children?: React.ReactNode
}>

/**
 * The blueprint frame, a hairline box with "+" registration marks pushed
 * outside its four corners. Cards, figures, framed buttons and dashboard
 * panels all wear it; per the system, a framed element never drops its marks.
 */
export function Frame({
  as = "div",
  className,
  children,
  hover = false,
  ...props
}: {
  as?: React.ElementType
  className?: string
  children?: React.ReactNode
  /** Light the border and the marks with the accent on hover. */
  hover?: boolean
} & React.HTMLAttributes<HTMLElement>) {
  const Tag = as as Poly
  return (
    <Tag className={cn("bp", hover && "bp-hover", className)} {...props}>
      {children}
      <Corners />
    </Tag>
  )
}

export function Corners() {
  return (
    <>
      <i className="bp-corner bp-corner-tl" aria-hidden />
      <i className="bp-corner bp-corner-tr" aria-hidden />
      <i className="bp-corner bp-corner-bl" aria-hidden />
      <i className="bp-corner bp-corner-br" aria-hidden />
    </>
  )
}
