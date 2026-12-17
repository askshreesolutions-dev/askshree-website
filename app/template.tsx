/**
 * Route transition.
 *
 * `template.tsx` remounts on every navigation, so a plain CSS animation gives
 * each page a soft entrance with no client component wrapping the tree, and
 * the reduced-motion rule in globals.css collapses it to nothing.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-in">{children}</div>
}
