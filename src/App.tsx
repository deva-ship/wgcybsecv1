import { useCallback, useState } from 'react'
import type { InvestigationStep, ViewState } from './types'
import { activeScenario } from './scenarios'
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
import UserDetail from './views/UserDetail'
import IncidentReport from './views/IncidentReport'
import KanbanView from './views/KanbanView'
import type { Ticket } from './scenarios/types'

export default function App() {
  const [viewState, setViewState] = useState<ViewState>({ view: 'home' })
  const [copilotOpen, setCopilotOpen] = useState(false)
  const [completedSteps, setCompletedSteps] = useState<Set<InvestigationStep>>(
    () => new Set(),
  )
  const [ticketEdits, setTicketEdits] = useState<Record<string, Partial<Ticket>>>({})
  const [createdTickets, setCreatedTickets] = useState<Ticket[]>([])

  const handleTicketEdit = useCallback(
    (ticketId: string, patch: Partial<Ticket>) => {
      setCreatedTickets((prevCreated) => {
        const isCreated = prevCreated.some((t) => t.id === ticketId)
        if (isCreated) {
          return prevCreated.map((t) => (t.id === ticketId ? { ...t, ...patch } : t))
        }
        return prevCreated
      })
      setTicketEdits((prev) => {
        // If it's a created ticket, we already handled it above; no base-ticket edit needed.
        if (createdTickets.some((t) => t.id === ticketId)) return prev
        return { ...prev, [ticketId]: { ...prev[ticketId], ...patch } }
      })
    },
    [createdTickets],
  )

  const handleTicketCreate = useCallback((ticket: Ticket) => {
    setCreatedTickets((prev) => [...prev, ticket])
  }, [])

  const scenario = activeScenario()
  const navigate = (vs: ViewState) => setViewState(vs)

  const isIdentity = scenario.scenarioId === 'identity'

  const markStep = useCallback(
    (step: InvestigationStep) => {
      if (!isIdentity) return
      setCompletedSteps((prev) => {
        if (prev.has(step)) return prev
        const next = new Set(prev)
        next.add(step)
        return next
      })
    },
    [isIdentity],
  )

  const fileRegisterTarget: ViewState = isIdentity
    ? { view: 'incident-report' }
    : { view: 'risk-register' }
  const fileRegisterLabel = isIdentity ? 'File Incident Report' : 'File Risk Register'

  const displayTask = isIdentity
    ? { ...scenario.task, assetsReviewed: completedSteps.size }
    : scenario.task

  const renderView = () => {
    switch (viewState.view) {
      case 'home':
        return <WorkspaceHome navigate={navigate} markStep={markStep} />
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
        return <SiemView navigate={navigate} markStep={markStep} />
      case 'cmdb':
        return <CmdbView navigate={navigate} />
      case 'identity':
        return <IdentityView navigate={navigate} />
      case 'user-detail':
        return <UserDetail userId={viewState.userId} navigate={navigate} markStep={markStep} />
      case 'incident-report':
        return <IncidentReport navigate={navigate} />
      case 'kanban':
        return (
          <KanbanView
            navigate={navigate}
            ticketEdits={ticketEdits}
            createdTickets={createdTickets}
            onTicketEdit={handleTicketEdit}
            onTicketCreate={handleTicketCreate}
          />
        )
      default:
        return <WorkspaceHome navigate={navigate} markStep={markStep} />
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Header
        task={displayTask}
        onFileRegister={() => navigate(fileRegisterTarget)}
        fileRegisterLabel={fileRegisterLabel}
      />
      {/* pt matches header height: 56px (single row) */}
      <main className="pt-14 min-h-screen">{renderView()}</main>
      <CopilotFab
        open={copilotOpen}
        onToggle={() => setCopilotOpen((o) => !o)}
        viewState={viewState}
      />
    </div>
  )
}
