import type { ViewState } from '../types'

interface Props {
  assetId: string
  fromFindingId: string | null
  navigate: (vs: ViewState) => void
}

// Full implementation in Pass 2
export default function AssetDetail({ assetId, fromFindingId, navigate }: Props) {
  const handleBack = () => {
    if (fromFindingId) {
      navigate({ view: 'finding-detail', findingId: fromFindingId })
    } else {
      navigate({ view: 'vuln-dashboard' })
    }
  }

  return (
    <div className="p-8">
      <button
        onClick={handleBack}
        className="text-cyan-400 hover:text-cyan-300 text-sm mb-4 inline-flex items-center gap-1 transition-colors"
      >
        ← {fromFindingId ? 'Back to Finding' : 'Back to Dashboard'}
      </button>
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-8 text-center">
        <h1 className="text-xl font-semibold text-slate-200 mb-2">Asset Detail (CMDB)</h1>
        <p className="font-mono text-sm text-slate-400 mb-2">{assetId}</p>
        <p className="text-slate-400 text-sm">Full implementation coming in Pass 2.</p>
      </div>
    </div>
  )
}
