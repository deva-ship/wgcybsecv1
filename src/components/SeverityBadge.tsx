import type { Severity } from '../types'

interface Props {
  severity: Severity
  score?: number
  size?: 'sm' | 'md'
}

const SEVERITY_STYLES: Record<Severity, string> = {
  Critical: 'bg-red-500/15 text-red-400 border-red-500/40',
  High: 'bg-orange-500/15 text-orange-400 border-orange-500/40',
  Medium: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/40',
  Low: 'bg-blue-500/15 text-blue-400 border-blue-500/40',
  Info: 'bg-slate-700/50 text-slate-400 border-slate-700',
}

export default function SeverityBadge({ severity, score, size = 'sm' }: Props) {
  const base =
    size === 'sm'
      ? 'inline-flex items-center gap-1 border rounded px-1.5 py-0.5 text-xs font-medium font-mono whitespace-nowrap'
      : 'inline-flex items-center gap-1.5 border rounded-md px-2.5 py-1 text-sm font-semibold font-mono whitespace-nowrap'

  return (
    <span className={`${base} ${SEVERITY_STYLES[severity]}`}>
      {severity}
      {score !== undefined && <span className="opacity-70">·{score.toFixed(1)}</span>}
    </span>
  )
}
