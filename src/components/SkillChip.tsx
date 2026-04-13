interface Props {
  label: string
  active?: boolean
}

export default function SkillChip({ label, active = true }: Props) {
  return (
    <span
      className={`inline-flex items-center border rounded px-2 py-0.5 text-xs font-medium transition-colors ${
        active
          ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
          : 'bg-slate-800 text-slate-400 border-slate-700'
      }`}
    >
      {label}
    </span>
  )
}
