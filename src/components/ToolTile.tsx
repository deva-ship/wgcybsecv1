import { Shield, Terminal, Database, Key, Ticket, MessageSquare } from 'lucide-react'

const ICON_MAP = { Shield, Terminal, Database, Key, Ticket, MessageSquare }

type IconName = keyof typeof ICON_MAP
type BadgeColor = 'red' | 'orange' | 'blue' | 'green'

const BADGE_STYLES: Record<BadgeColor, string> = {
  red: 'bg-red-500/15 text-red-400 border-red-500/40',
  orange: 'bg-orange-500/15 text-orange-400 border-orange-500/40',
  blue: 'bg-blue-500/15 text-blue-400 border-blue-500/40',
  green: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40',
}

interface Props {
  name: string
  description: string
  icon: IconName
  badge?: { count: number; label: string; color: BadgeColor } | null
  onClick?: () => void
}

export default function ToolTile({ name, description, icon, badge, onClick }: Props) {
  const Icon = ICON_MAP[icon]

  return (
    <button
      onClick={onClick}
      className="group w-full text-left bg-slate-900 border border-slate-800 rounded-lg px-4 py-3.5 hover:border-slate-600 hover:bg-slate-800/60 transition-all duration-150 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
    >
      <div className="flex items-start justify-between gap-3 mb-2.5">
        <div className="flex-shrink-0 w-8 h-8 rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center group-hover:border-slate-600 transition-colors">
          <Icon size={16} className="text-cyan-400" />
        </div>
        {badge && (
          <span
            className={`inline-flex items-center gap-1 border rounded px-1.5 py-0.5 text-xs font-medium ${BADGE_STYLES[badge.color]}`}
          >
            <span className="font-semibold">{badge.count}</span>
            <span className="opacity-80">{badge.label}</span>
          </span>
        )}
      </div>
      <div className="text-sm font-semibold text-slate-200 mb-1 group-hover:text-white transition-colors">
        {name}
      </div>
      <div className="text-xs text-slate-500 leading-relaxed">{description}</div>
      <div className="mt-2.5 flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
        <span className="text-xs text-slate-500">Active</span>
      </div>
    </button>
  )
}
