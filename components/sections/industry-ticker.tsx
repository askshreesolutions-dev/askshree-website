import { industries } from "@/lib/content"

/**
 * The marquee of served industries.
 *
 * The list is rendered twice and the track translated by exactly -50%, so the
 * loop closes with no visible seam. `aria-hidden` on the duplicate keeps the
 * repeat out of the accessibility tree.
 */
export function IndustryTicker({ label }: { label?: string }) {
  const names = [
    ...industries.items.map((i) => i.name),
    ...industries.emerging.items.map((i) => i.name),
  ]

  return (
    <section
      className="overflow-hidden border-b border-line bg-steel-100 py-4"
      aria-label={label ?? "Industries we serve"}
    >
      <div className="flex w-max animate-ticker items-center gap-4 hover:[animation-play-state:paused]">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className="flex items-center gap-4"
            aria-hidden={copy === 1}
          >
            {names.map((name) => (
              <span
                key={`${copy}-${name}`}
                className="flex flex-none items-center gap-4"
              >
                <span className="font-heading text-[15px] tracking-[0.14em] whitespace-nowrap text-steel-800 uppercase">
                  {name}
                </span>
                <span className="flex-none text-[12px] text-steel-500">✛</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
