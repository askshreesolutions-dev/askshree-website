import { cn } from "@/lib/utils"

/**
 * Form controls on native elements.
 *
 * Fields sit on pure white rather than the source system's grey surface, on a
 * tinted card the grey read as dirty, and white keeps the "ruled form on a
 * drafting sheet" idea intact.
 */
const CONTROL =
  "w-full min-h-[42px] rounded-none border border-line bg-raised px-3 py-2.5 font-body text-[14.5px] text-ink caret-steel transition-[border-color,box-shadow] duration-200 ease-sheet placeholder:text-ink-500 hover:border-line-strong focus-visible:border-steel focus-visible:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-steel)_14%,transparent)] focus-visible:outline-none aria-[invalid=true]:border-[#a4443a]"

export function Field({
  label,
  htmlFor,
  hint,
  error,
  className,
  children,
}: {
  label: string
  htmlFor: string
  hint?: string
  error?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex flex-col", className)}>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 font-heading text-[12px] tracking-[0.1em] text-ink-700 uppercase"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-[12.5px] text-[#a4443a]">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-[12.5px] text-ink-600">{hint}</p>
      ) : null}
    </div>
  )
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(CONTROL, className)} {...props} />
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(CONTROL, "min-h-[112px] resize-y", className)}
      {...props}
    />
  )
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        className={cn(CONTROL, "appearance-none pr-10", className)}
        {...props}
      >
        {children}
      </select>
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink-600"
        aria-hidden
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  )
}
