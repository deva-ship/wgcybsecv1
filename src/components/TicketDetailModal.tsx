import { useEffect, useMemo, useState } from 'react'
import { X, Calendar, Inbox, Plus, Info } from 'lucide-react'
import type { Ticket, TeamMember, TicketStatus, TicketPriority } from '../scenarios/types'
import { S } from '../styles'

const STATUS_LABELS: Record<TicketStatus, string> = {
  backlog: 'Backlog',
  todo: 'To Do',
  'in-progress': 'In Progress',
  done: 'Done',
}

const STATUS_ORDER: TicketStatus[] = ['backlog', 'todo', 'in-progress', 'done']

const PRIORITY_BADGE: Record<TicketPriority, string> = {
  P1: S.badge.red,
  P2: S.badge.orange,
  P3: S.badge.yellow,
  P4: S.badge.blue,
}

const AVATAR_BG: Record<TeamMember['avatarColor'], string> = {
  cyan: 'bg-gradient-to-br from-cyan-500 to-blue-600',
  purple: 'bg-gradient-to-br from-purple-500 to-pink-600',
  emerald: 'bg-gradient-to-br from-emerald-500 to-teal-600',
  amber: 'bg-gradient-to-br from-amber-500 to-orange-600',
  rose: 'bg-gradient-to-br from-rose-500 to-red-600',
  slate: 'bg-gradient-to-br from-slate-600 to-slate-700',
}

const PRIORITY_HINTS: Record<TicketPriority, string> = {
  P1: 'Actively exploited or data at risk right now.',
  P2: 'Urgent. Escalate before end of shift.',
  P3: 'Standard triage within a few days.',
  P4: 'Admin, cleanup, or low-urgency work.',
}

const SUGGESTED_LABELS = [
  'investigation',
  'triage',
  'access-review',
  'iam',
  'phishing',
  'dlp',
  'compliance',
  'threat-intel',
]

const DESCRIPTION_TEMPLATE = `What happened:


Impact:


Next step:
`

type Mode = 'view' | 'edit' | 'create'

interface BaseProps {
  onClose: () => void
}

interface ViewProps extends BaseProps {
  mode: 'view'
  ticket: Ticket
  assignee: TeamMember
  onStatusChange: (status: TicketStatus) => void
}

interface EditProps extends BaseProps {
  mode: 'edit'
  ticket: Ticket
  assignee: TeamMember
  onFieldChange: (patch: Partial<Ticket>) => void
}

interface CreateProps extends BaseProps {
  mode: 'create'
  assignee: TeamMember
  initialStatus: TicketStatus
  nextId: string
  createdDate: string
  onCreate: (ticket: Ticket) => void
}

type Props = ViewProps | EditProps | CreateProps

export default function TicketDetailModal(props: Props) {
  const { mode, onClose } = props

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // Local draft state for create mode (edit writes directly through).
  const [draftTitle, setDraftTitle] = useState('')
  const [draftDescription, setDraftDescription] = useState('')
  const [draftPriority, setDraftPriority] = useState<TicketPriority>('P3')
  const [draftDue, setDraftDue] = useState('')
  const [draftLabels, setDraftLabels] = useState<string[]>([])
  const [labelInput, setLabelInput] = useState('')

  const title = mode === 'create' ? draftTitle : props.ticket.title
  const description = mode === 'create' ? draftDescription : props.ticket.description
  const priority = mode === 'create' ? draftPriority : props.ticket.priority
  const due = mode === 'create' ? draftDue : props.ticket.due
  const labels = mode === 'create' ? draftLabels : props.ticket.labels

  const effectiveId = mode === 'create' ? props.nextId : props.ticket.id
  const effectiveStatus: TicketStatus = mode === 'create' ? props.initialStatus : props.ticket.status
  const effectiveCreated = mode === 'create' ? props.createdDate : props.ticket.created
  const effectiveReporter = mode === 'create' ? props.assignee.name : props.ticket.reporter
  const isActive = mode === 'create' ? false : props.ticket.isActive === true

  const canSubmit = useMemo(() => {
    if (mode !== 'create') return false
    return draftTitle.trim().length >= 6 && draftDescription.trim().length >= 10
  }, [mode, draftTitle, draftDescription])

  const handleLabelCommit = () => {
    const value = labelInput.trim().toLowerCase()
    if (!value) return
    if (mode === 'create') {
      if (!draftLabels.includes(value)) setDraftLabels([...draftLabels, value])
      setLabelInput('')
    } else if (mode === 'edit') {
      if (!labels.includes(value)) props.onFieldChange({ labels: [...labels, value] })
      setLabelInput('')
    }
  }

  const handleLabelRemove = (label: string) => {
    if (mode === 'create') {
      setDraftLabels(draftLabels.filter((l) => l !== label))
    } else if (mode === 'edit') {
      props.onFieldChange({ labels: labels.filter((l) => l !== label) })
    }
  }

  const handleLabelSuggest = (label: string) => {
    if (labels.includes(label)) return
    if (mode === 'create') {
      setDraftLabels([...draftLabels, label])
    } else if (mode === 'edit') {
      props.onFieldChange({ labels: [...labels, label] })
    }
  }

  const handleCreate = () => {
    if (mode !== 'create' || !canSubmit) return
    const ticket: Ticket = {
      id: props.nextId,
      title: draftTitle.trim(),
      description: draftDescription.trim(),
      priority: draftPriority,
      status: props.initialStatus,
      assigneeId: props.assignee.id,
      reporter: props.assignee.name,
      created: props.createdDate,
      due: draftDue || props.createdDate,
      labels: draftLabels,
    }
    props.onCreate(ticket)
    onClose()
  }

  const editable = mode === 'edit' || mode === 'create'
  const modalTitleId = 'ticket-modal-title'

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="pointer-events-auto w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-lg shadow-2xl"
          role="dialog"
          aria-modal="true"
          aria-labelledby={modalTitleId}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-800">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className="font-mono text-xs text-slate-400">{effectiveId}</span>
                {!editable && <span className={PRIORITY_BADGE[priority]}>{priority}</span>}
                {isActive && (
                  <span className="bg-red-500/15 text-red-400 border border-red-500/30 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                    Investigate
                  </span>
                )}
                <span className={S.badge.slate}>{STATUS_LABELS[effectiveStatus]}</span>
                {mode === 'edit' && (
                  <span className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold">
                    • Editable
                  </span>
                )}
                {mode === 'create' && (
                  <span className="text-[10px] text-cyan-400 uppercase tracking-wider font-semibold">
                    • New ticket
                  </span>
                )}
              </div>
              {editable ? (
                <div>
                  <input
                    id={modalTitleId}
                    value={title}
                    onChange={(e) =>
                      mode === 'create'
                        ? setDraftTitle(e.target.value)
                        : props.onFieldChange({ title: e.target.value })
                    }
                    placeholder="Investigate suspicious Okta login: s.carvalho"
                    className="w-full bg-transparent border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 rounded px-2.5 py-1.5 text-lg font-semibold text-slate-100 placeholder-slate-600 focus:outline-none"
                  />
                  <HelperLine>
                    A good title starts with a verb and names the specific thing.
                    "Investigate suspicious Okta login", not "login issue".
                  </HelperLine>
                </div>
              ) : (
                <h2 id={modalTitleId} className="text-lg font-semibold text-slate-100 leading-snug">
                  {title}
                </h2>
              )}
            </div>
            <button
              onClick={onClose}
              className="flex-shrink-0 p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>

          {/* Metadata grid */}
          <div className="grid grid-cols-2 gap-x-5 gap-y-3 px-5 py-4 border-b border-slate-800">
            <div>
              <div className={S.fieldLabel}>Assignee</div>
              <div className="flex items-center gap-2">
                <div
                  className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white ${AVATAR_BG[props.assignee.avatarColor]}`}
                >
                  {props.assignee.initials}
                </div>
                <span className="text-sm text-slate-200">{props.assignee.name}</span>
              </div>
            </div>
            <div>
              <div className={S.fieldLabel}>Reporter</div>
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <Inbox size={12} className="text-slate-500" />
                <span>{effectiveReporter}</span>
              </div>
            </div>
            <div>
              <div className={S.fieldLabel}>Priority</div>
              {editable ? (
                <div>
                  <select
                    value={priority}
                    onChange={(e) => {
                      const p = e.target.value as TicketPriority
                      if (mode === 'create') setDraftPriority(p)
                      else props.onFieldChange({ priority: p })
                    }}
                    className={S.select}
                  >
                    {(['P1', 'P2', 'P3', 'P4'] as TicketPriority[]).map((p) => (
                      <option key={p} value={p}>
                        {p}: {PRIORITY_HINTS[p]}
                      </option>
                    ))}
                  </select>
                  <HelperLine>{PRIORITY_HINTS[priority]}</HelperLine>
                </div>
              ) : (
                <span className={PRIORITY_BADGE[priority]}>{priority}</span>
              )}
            </div>
            <div>
              <div className={S.fieldLabel}>Due</div>
              {editable ? (
                <div>
                  <input
                    type="date"
                    value={due}
                    onChange={(e) => {
                      if (mode === 'create') setDraftDue(e.target.value)
                      else props.onFieldChange({ due: e.target.value })
                    }}
                    className={S.input}
                  />
                  <HelperLine>
                    Match the urgency to the priority. P2 rarely spans more than a day or two.
                  </HelperLine>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm text-slate-300 font-mono">
                  <Calendar size={12} className="text-slate-500" />
                  <span>{due}</span>
                </div>
              )}
            </div>
            {!editable && (
              <div className="col-span-2">
                <div className={S.fieldLabel}>Created</div>
                <div className="flex items-center gap-2 text-sm text-slate-300 font-mono">
                  <Calendar size={12} className="text-slate-500" />
                  <span>{effectiveCreated}</span>
                </div>
              </div>
            )}
          </div>

          {/* Labels */}
          <div className="px-5 py-4 border-b border-slate-800">
            <div className={S.fieldLabel}>Labels</div>
            {editable ? (
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                  {labels.map((label) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded px-2 py-0.5 text-xs font-medium"
                    >
                      {label}
                      <button
                        onClick={() => handleLabelRemove(label)}
                        className="text-cyan-400/70 hover:text-cyan-300"
                        aria-label={`Remove ${label}`}
                      >
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                  <input
                    value={labelInput}
                    onChange={(e) => setLabelInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleLabelCommit()
                      }
                    }}
                    placeholder="add label + Enter"
                    className="bg-slate-800 border border-slate-700 rounded px-2 py-0.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-32"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider mr-1">
                    Common:
                  </span>
                  {SUGGESTED_LABELS.filter((l) => !labels.includes(l)).map((label) => (
                    <button
                      key={label}
                      onClick={() => handleLabelSuggest(label)}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-400 bg-slate-800 border border-slate-700 hover:border-slate-600 hover:text-slate-200 rounded px-1.5 py-0.5 transition-colors"
                    >
                      <Plus size={9} />
                      {label}
                    </button>
                  ))}
                </div>
                <HelperLine>
                  Tag the system (okta, siem), category (investigation), and outcome if known.
                </HelperLine>
              </div>
            ) : labels.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {labels.map((label) => (
                  <span key={label} className={S.badge.cyan}>
                    {label}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-xs text-slate-600 italic">No labels</span>
            )}
          </div>

          {/* Description */}
          <div className="px-5 py-4 border-b border-slate-800">
            <div className={S.fieldLabel}>Description</div>
            {editable ? (
              <div>
                <textarea
                  value={description}
                  onChange={(e) => {
                    if (mode === 'create') setDraftDescription(e.target.value)
                    else props.onFieldChange({ description: e.target.value })
                  }}
                  placeholder={DESCRIPTION_TEMPLATE}
                  rows={5}
                  className={`${S.textarea} font-sans leading-relaxed`}
                />
                <HelperLine>
                  Cover three things: what happened, why it matters (impact), and what to do next.
                  Cite specific evidence: timestamps, IPs, asset names.
                </HelperLine>
              </div>
            ) : (
              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {description}
              </p>
            )}
          </div>

          {/* Footer: Move-to status (view + edit) OR Create button (create) */}
          {mode === 'create' ? (
            <div className="px-5 py-4 bg-slate-900/60 flex items-center justify-between gap-3">
              <div className="text-xs text-slate-500">
                Ticket will be created in{' '}
                <span className="text-slate-300 font-semibold">
                  {STATUS_LABELS[props.initialStatus]}
                </span>
                {' '}and assigned to you.
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={onClose}
                  className="px-3 py-1.5 text-xs font-medium rounded border border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreate}
                  disabled={!canSubmit}
                  className={
                    canSubmit
                      ? 'px-3 py-1.5 text-xs font-semibold rounded border border-cyan-500/60 bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 transition-colors'
                      : 'px-3 py-1.5 text-xs font-semibold rounded border border-slate-700 bg-slate-800 text-slate-500 cursor-not-allowed'
                  }
                >
                  Create ticket
                </button>
              </div>
            </div>
          ) : (
            <div className="px-5 py-4 bg-slate-900/60">
              <div className={S.fieldLabel}>Move to</div>
              <div className="flex flex-wrap gap-2">
                {STATUS_ORDER.map((status) => {
                  const isCurrent = status === effectiveStatus
                  return (
                    <button
                      key={status}
                      onClick={() => {
                        if (isCurrent) return
                        if (mode === 'view') props.onStatusChange(status)
                        else if (mode === 'edit') props.onFieldChange({ status })
                      }}
                      disabled={isCurrent}
                      className={
                        isCurrent
                          ? 'px-3 py-1.5 text-xs font-medium rounded border border-cyan-500/40 bg-cyan-500/10 text-cyan-400 cursor-default'
                          : 'px-3 py-1.5 text-xs font-medium rounded border border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600 hover:bg-slate-700 transition-colors'
                      }
                    >
                      {STATUS_LABELS[status]}
                      {isCurrent && <span className="ml-1.5 text-cyan-500">•</span>}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

function HelperLine({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-1.5 mt-1.5 text-[11px] text-slate-500 leading-snug">
      <Info size={10} className="flex-shrink-0 mt-0.5 text-slate-600" />
      <span>{children}</span>
    </div>
  )
}
