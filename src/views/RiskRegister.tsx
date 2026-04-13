import type { ViewState } from '../types'

interface Props {
  navigate: (vs: ViewState) => void
}

// Full implementation in Pass 3 (after marketing-microsite copy review)
export default function RiskRegister({ navigate }: Props) {
  return (
    <div className="p-8">
      <button
        onClick={() => navigate({ view: 'vuln-dashboard' })}
        className="text-cyan-400 hover:text-cyan-300 text-sm mb-4 inline-flex items-center gap-1 transition-colors"
      >
        ← Back to Dashboard
      </button>
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-8 text-center">
        <h1 className="text-xl font-semibold text-slate-200 mb-2">Risk Register</h1>
        <p className="text-slate-400 text-sm">Full implementation coming in Pass 3.</p>
      </div>
    </div>
  )
}
