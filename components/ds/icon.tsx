import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BellRing,
  Boxes,
  Briefcase,
  CheckSquare,
  ClipboardList,
  Clock,
  Cloud,
  Contact,
  Copy,
  Cpu,
  Crosshair,
  EyeOff,
  Factory,
  FileText,
  Flag,
  GitBranch,
  GraduationCap,
  HardHat,
  Landmark,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  Megaphone,
  Package,
  Rocket,
  Route,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  Store,
  Table,
  Target,
  TrendingDown,
  TrendingUp,
  Truck,
  UserPlus,
  UserX,
  Users,
  Utensils,
  Workflow,
  type LucideIcon,
} from "lucide-react"

/**
 * The icon set, keyed by the names used in `content/*.json`.
 *
 * Lucide at stroke-width 1.5 throughout, the system's technical, thin-stroke
 * look. Adding an icon means adding it here and using its key in the JSON.
 */
const ICONS: Record<string, LucideIcon> = {
  activity: Activity,
  "arrow-right": ArrowRight,
  "arrow-up-right": ArrowUpRight,
  "bar-chart": BarChart3,
  "bell-ring": BellRing,
  boxes: Boxes,
  briefcase: Briefcase,
  "check-square": CheckSquare,
  "clipboard-list": ClipboardList,
  clock: Clock,
  cloud: Cloud,
  contact: Contact,
  copy: Copy,
  cpu: Cpu,
  crosshair: Crosshair,
  "eye-off": EyeOff,
  factory: Factory,
  "file-text": FileText,
  flag: Flag,
  "git-branch": GitBranch,
  "graduation-cap": GraduationCap,
  "hard-hat": HardHat,
  landmark: Landmark,
  "layout-dashboard": LayoutDashboard,
  "life-buoy": LifeBuoy,
  lock: Lock,
  megaphone: Megaphone,
  package: Package,
  rocket: Rocket,
  route: Route,
  shield: Shield,
  sliders: SlidersHorizontal,
  sparkles: Sparkles,
  stethoscope: Stethoscope,
  store: Store,
  table: Table,
  target: Target,
  "trending-down": TrendingDown,
  "trending-up": TrendingUp,
  truck: Truck,
  "user-plus": UserPlus,
  "user-x": UserX,
  users: Users,
  utensils: Utensils,
  workflow: Workflow,
}

export function Icon({
  name,
  className,
  size = 22,
}: {
  name: string
  className?: string
  size?: number
}) {
  const Cmp = ICONS[name] ?? Crosshair
  return <Cmp size={size} strokeWidth={1.5} className={className} aria-hidden />
}

/** Lucide dropped brand marks, so LinkedIn is drawn here. */
export function LinkedInIcon({
  className,
  size = 15,
}: {
  className?: string
  size?: number
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  )
}
