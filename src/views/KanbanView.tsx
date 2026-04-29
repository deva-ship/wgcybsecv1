import { useMemo, useState } from 'react'
import { ArrowLeft, ChevronRight, Plus, Filter, Search } from 'lucide-react'
import type { ViewState } from '../types'
import type { Ticket, TicketStatus, TeamMember, TicketPriority } from '../scenarios/types'
import { activeScenario } from '../scenarios'
import TicketDetailModal from '../components/TicketDetailModal'

interface Props {
  navigate: (vs: ViewState) => void
  ticketEdits: Record<string, Partial<Ticket>>
  createdTickets: Ticket[]
  onTicketEdit: (ticketId: string, patch: Partial<Ticket>) => void
  onTicketCreate: (ticket: Ticket) => void
}

const COLUMNS: Array<{ id: TicketStatus; label: string }> = [
  { id: 'backlog', label: 'Backlog' },
  { id: 'todo', label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'done', label: 'Done' },
]

const PRIORITY_BADGE: Record<TicketPriority, string> = {
  P1: 'bg-red-500/15 text-red-400 border border-red-500/40',
  P2: 'bg-orange-500/15 text-orange-400 border border-orange-500/40',
  P3: 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/30',
  P4: 'bg-blue-500/10 text-blue-400 border border-blue-500/30',
}

const AVATAR_BG: Record<TeamMember['avatarColor'], string> = {
  cyan: 'bg-gradient-to-br from-cyan-500 to-blue-600',
  purple: 'bg-gradient-to-br from-purple-500 to-pink-600',
  emerald: 'bg-gradient-to-br from-emerald-500 to-teal-600',
  amber: 'bg-gradient-to-br from-amber-500 to-orange-600',
  rose: 'bg-gradient-to-br from-rose-500 to-red-600',
  slate: 'bg-gradient-to-br from-slate-600 to-slate-700',
}

const TODAY = '2026-04-15'

type ModalState =
  | { mode: 'closed' }
  | { mode: 'view-or-edit'; ticketId: string }
  | { mode: 'create'; initialStatus: TicketStatus }

export default function KanbanView({
  navigate,
  ticketEdits,
  createdTickets,
  onTicketEdit,
  onTicketCreate,
}: Props) {
  const scenario = activeScenario()
  const { tickets: baseTickets, currentUser, teammates } = scenario

  const [modal, setModal] = useState<ModalState>({ mode: 'closed' })
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dragOverCol, setDragOverCol] = useState<TicketStatus | null>(null)

  // Merge base tickets with edits, then append user-created tickets.
  const tickets = useMemo<Ticket[]>(
    () => [
      ...baseTickets.map((t) => ({ ...t, ...(ticketEdits[t.id] ?? {}) })),
      ...createdTickets,
    ],
    [baseTickets, ticketEdits, createdTickets],
  )

  const byStatus = useMemo(() => {
    const m: Record<TicketStatus, Ticket[]> = {
      backlog: [],
      todo: [],
      'in-progress': [],
      done: [],
    }
    tickets.forEach((t) => m[t.status].push(t))
    for (const status of Object.keys(m) as TicketStatus[]) {
      m[status].sort((a, b) => (b.isActive ? 1 : 0) - (a.isActive ? 1 : 0))
    }
    return m
  }, [tickets])

  const allMembers = useMemo<TeamMember[]>(
    () => [currentUser, ...teammates],
    [currentUser, teammates],
  )
  const memberById = useMemo(() => {
    const map: Record<string, TeamMember> = {}
    allMembers.forEach((m) => (map[m.id] = m))
    return map
  }, [allMembers])

  const openTicket = modal.mode === 'view-or-edit' ? tickets.find((t) => t.id === modal.ticketId) ?? null : null
  const openTicketEditable = openTicket ? openTicket.assigneeId === currentUser.id : false

  const handleDrop = (status: TicketStatus) => {
    if (draggingId) {
      const ticket = tickets.find((t) => t.id === draggingId)
      if (ticket && ticket.status !== status) {
        onTicketEdit(draggingId, { status })
      }
    }
    setDraggingId(null)
    setDragOverCol(null)
  }

  const nextNewTicketId = `SEC-${5100 + createdTickets.length}`

  return (
    <div className="h-[calc(100vh-56px)] flex flex-col bg-slate-950">
      {/* Breadcrumb */}
      <div className="flex-shrink-0 flex items-center gap-2 px-4 py-2 border-b border-slate-800/60 bg-slate-900/20">
        <button
          onClick={() => navigate({ view: 'home' })}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
        >
          <ArrowLeft size={12} />
          Home
        </button>
        <ChevronRight size={11} className="text-slate-700" />
        <span className="text-xs text-slate-500">Tickets</span>
        <ChevronRight size={11} className="text-slate-700" />
        <span className="text-xs text-slate-300">SOC Board</span>
      </div>

      {/* Toolbar */}
      <div className="flex-shrink-0 flex items-center gap-3 px-5 py-3 border-b border-slate-800 bg-slate-900/30">
        <div>
          <div className="text-sm font-semibold text-slate-100">SOC Board</div>
          <div className="text-xs text-slate-500">Meridian Security Operations · Active Sprint</div>
        </div>
        <div className="flex-1" />
        <button
          onClick={() => setModal({ mode: 'create', initialStatus: 'backlog' })}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-cyan-300 border border-cyan-500/50 bg-cyan-500/10 rounded hover:bg-cyan-500/20 transition-colors"
        >
          <Plus size={11} />
          New ticket
        </button>
        <div className="w-px h-4 bg-slate-700" />
        <button className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-slate-300 border border-slate-700 bg-slate-800 rounded hover:border-slate-600 transition-colors cursor-default">
          <Filter size={11} />
          All tickets
        </button>
        <button className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-slate-400 border border-slate-700 bg-slate-800 rounded hover:border-slate-600 transition-colors cursor-default">
          <Search size={11} />
          Search
        </button>
        <div className="w-px h-4 bg-slate-700" />
        <div className="flex items-center -space-x-1.5">
          {allMembers.slice(0, 5).map((m) => (
            <div
              key={m.id}
              title={m.name}
              className={`w-6 h-6 rounded-full border-2 border-slate-900 flex items-center justify-center text-[10px] font-bold text-white ${AVATAR_BG[m.avatarColor]}`}
            >
              {m.initials}
            </div>
          ))}
        </div>
      </div>

      {/* Board */}
      <div className="flex-1 min-h-0 overflow-x-auto">
        <div className="h-full flex gap-3 px-5 py-4 min-w-max">
          {COLUMNS.map((col) => {
            const colTickets = byStatus[col.id]
            const isDropTarget = dragOverCol === col.id && draggingId !== null
            return (
              <div
                key={col.id}
                className={`w-[300px] flex-shrink-0 flex flex-col rounded-lg border transition-colors ${
                  isDropTarget
                    ? 'border-cyan-500/60 border-dashed bg-cyan-500/[0.03]'
                    : 'border-slate-800 bg-slate-900/40'
                }`}
                onDragOver={(e) => {
                  e.preventDefault()
                  if (dragOverCol !== col.id) setDragOverCol(col.id)
                }}
                onDragLeave={(e) => {
                  if (e.currentTarget === e.target) setDragOverCol(null)
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  handleDrop(col.id)
                }}
              >
                {/* Column header */}
                <div className="flex-shrink-0 flex items-center justify-between px-3 py-2.5 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      {col.label}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 bg-slate-800 rounded px-1.5 py-0.5">
                      {colTickets.length}
                    </span>
                  </div>
                  <button
                    onClick={() => setModal({ mode: 'create', initialStatus: col.id })}
                    className="p-0.5 text-slate-500 hover:text-cyan-400 hover:bg-slate-800 rounded transition-colors"
                    aria-label={`Add ticket to ${col.label}`}
                    title={`New ticket in ${col.label}`}
                  >
                    <Plus size={13} />
                  </button>
                </div>

                {/* Cards */}
                <div className="flex-1 min-h-0 overflow-y-auto p-2 space-y-2">
                  {colTickets.length === 0 ? (
                    <div className="text-center text-xs text-slate-600 py-8">No tickets</div>
                  ) : (
                    colTickets.map((ticket) => {
                      const assignee = memberById[ticket.assigneeId] ?? currentUser
                      const isDragging = draggingId === ticket.id
                      return (
                        <div
                          key={ticket.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.effectAllowed = 'move'
                            setDraggingId(ticket.id)
                          }}
                          onDragEnd={() => {
                            setDraggingId(null)
                            setDragOverCol(null)
                          }}
                          onClick={() => setModal({ mode: 'view-or-edit', ticketId: ticket.id })}
                          className={`group ${
                            ticket.isActive
                              ? 'border-l-2 border-l-red-500 bg-red-500/5'
                              : 'border-l-2 border-l-transparent'
                          } bg-slate-900 border border-slate-800 rounded hover:border-slate-700 cursor-pointer transition-colors px-3 py-2.5 ${
                            isDragging ? 'opacity-40' : ''
                          }`}
                        >
                          <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                            <span className="font-mono text-[11px] text-slate-500">{ticket.id}</span>
                            <span
                              className={`rounded px-1.5 py-0 text-[10px] font-bold leading-4 ${PRIORITY_BADGE[ticket.priority]}`}
                            >
                              {ticket.priority}
                            </span>
                            {ticket.isActive && (
                              <span className="bg-red-500/15 text-red-400 border border-red-500/30 rounded px-1.5 py-0 text-[9px] font-semibold uppercase tracking-wider leading-4">
                                Investigate
                              </span>
                            )}
                            {ticket.assigneeId === currentUser.id && !ticket.isActive && (
                              <span className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded px-1.5 py-0 text-[9px] font-semibold uppercase tracking-wider leading-4">
                                Yours
                              </span>
                            )}
                          </div>

                          <div className="text-sm text-slate-200 leading-snug mb-2.5 line-clamp-2">
                            {ticket.title}
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1 min-w-0">
                              {ticket.labels.slice(0, 2).map((label) => (
                                <span
                                  key={label}
                                  className="text-[10px] text-slate-400 bg-slate-800 border border-slate-700 rounded px-1.5 py-0.5 truncate"
                                >
                                  {label}
                                </span>
                              ))}
                            </div>
                            <div
                              title={assignee.name}
                              className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-white ${AVATAR_BG[assignee.avatarColor]}`}
                            >
                              {assignee.initials}
                            </div>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Detail modal (view or edit) */}
      {openTicket && openTicketEditable && (
        <TicketDetailModal
          mode="edit"
          ticket={openTicket}
          assignee={memberById[openTicket.assigneeId] ?? currentUser}
          onClose={() => setModal({ mode: 'closed' })}
          onFieldChange={(patch) => onTicketEdit(openTicket.id, patch)}
        />
      )}
      {openTicket && !openTicketEditable && (
        <TicketDetailModal
          mode="view"
          ticket={openTicket}
          assignee={memberById[openTicket.assigneeId] ?? currentUser}
          onClose={() => setModal({ mode: 'closed' })}
          onStatusChange={(status) => onTicketEdit(openTicket.id, { status })}
        />
      )}

      {/* Create modal */}
      {modal.mode === 'create' && (
        <TicketDetailModal
          mode="create"
          assignee={currentUser}
          initialStatus={modal.initialStatus}
          nextId={nextNewTicketId}
          createdDate={TODAY}
          onClose={() => setModal({ mode: 'closed' })}
          onCreate={(ticket) => {
            onTicketCreate(ticket)
            setModal({ mode: 'closed' })
          }}
        />
      )}
    </div>
  )
}
