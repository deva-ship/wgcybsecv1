interface Props {
  children: React.ReactNode
  className?: string
  dim?: boolean
}

export default function MonoText({ children, className = '', dim = false }: Props) {
  return (
    <span
      className={`font-mono text-sm ${dim ? 'text-slate-400' : 'text-slate-200'} ${className}`}
    >
      {children}
    </span>
  )
}
