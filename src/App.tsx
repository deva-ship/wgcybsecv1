import { useState } from 'react'
import type { ViewState } from './types'
import { TASK } from './data'
import Header from './components/Header'
import CopilotFab from './components/CopilotFab'
import WorkspaceHome from './views/WorkspaceHome'
import VulnDashboard from './views/VulnDashboard'
import FindingDetail from './views/FindingDetail'
import AssetDetail from './views/AssetDetail'
import RiskRegister from './views/RiskRegister'
import ShiftSummary from './views/ShiftSummary'
import SiemView from './views/SiemView'
import CmdbView from './views/CmdbView'
import IdentityView from './views/IdentityView'

export default function App() {
  const [viewState, setViewState] = useState<ViewState>({ view: 'home' })
  const [copilotOpen, setCopilotOpen] = useState(false)

  const navigate = (vs: ViewState) => setViewState(vs)

  const renderView = () => {
    switch (viewState.view) {
      case 'home':
        return <WorkspaceHome navigate={navigate} />
      case 'vuln-dashboard':
        return <VulnDashboard navigate={navigate} />
      case 'finding-detail':
        return <FindingDetail findingId={viewState.findingId} navigate={navigate} />
      case 'asset-detail':
        return (
          <AssetDetail
            assetId={viewState.assetId}
            fromFindingId={viewState.fromFindingId}
            navigate={navigate}
          />
        )
      case 'risk-register':
        return <RiskRegister navigate={navigate} />
      case 'shift-summary':
        return <ShiftSummary navigate={navigate} />
      case 'siem':
        return <SiemView navigate={navigate} />
      case 'cmdb':
        return <CmdbView navigate={navigate} />
      case 'identity':
        return <IdentityView navigate={navigate} />
      default:
        return <WorkspaceHome navigate={navigate} />
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Header task={TASK} onFileRegister={() => navigate({ view: 'risk-register' })} />
      {/* pt matches header height: 56px (single row) */}
      <main className="pt-14 min-h-screen">{renderView()}</main>
      <CopilotFab open={copilotOpen} onToggle={() => setCopilotOpen((o) => !o)} />
    </div>
  )
}
