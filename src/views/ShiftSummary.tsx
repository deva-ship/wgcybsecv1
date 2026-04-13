import type { ViewState } from '../types'

interface Props {
  navigate: (vs: ViewState) => void
}

// Full implementation in Pass 3
export default function ShiftSummary({ navigate }: Props) {
  return (
    <div className="p-8">
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-8 text-center">
        <h1 className="text-xl font-semibold text-slate-200 mb-2">Shift Summary</h1>
        <p className="text-slate-400 text-sm">Full implementation coming in Pass 3.</p>
        <button
          onClick={() => navigate({ view: 'home' })}
          className="mt-4 text-cyan-400 hover:text-cyan-300 text-sm transition-colors"
        >
          ← Back to Workspace
        </button>
      </div>
    </div>
  )
}
