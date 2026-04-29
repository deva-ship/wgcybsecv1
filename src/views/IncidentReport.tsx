import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Send,
  CheckCircle,
  AlertTriangle,
  Info,
  Check,
  ShieldAlert,
} from 'lucide-react'
import type { ViewState } from '../types'
import { activeScenario } from '../scenarios'
import MonoText from '../components/MonoText'
import { S } from '../styles'

interface Props {
  navigate: (vs: ViewState) => void
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
      {children}
      {required && <span className="text-red-400 ml-1">*</span>}
    </label>
  )
}

const textareaClass =
  'w-full bg-slate-800 border border-slate-700 rounded px-3 py-2.5 text-sm text-slate-200 leading-relaxed resize-y focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 font-sans'

function Dropdown({
  value,
  options,
  onChange,
}: {
  value: string
  options: Array<{ value: string; label: string }>
  onChange: (v: string) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onDocMouseDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocMouseDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const current = options.find((o) => o.value === value)

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 hover:border-slate-600 transition-colors"
      >
        <span className="truncate">{current?.label ?? value}</span>
        <ChevronDown
          size={14}
          className={`text-slate-400 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div className="absolute left-0 right-0 top-full mt-1 z-20 bg-slate-800 border border-slate-700 rounded shadow-lg shadow-slate-950/50 overflow-hidden">
          {options.map((opt) => {
            const selected = opt.value === value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value)
                  setOpen(false)
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm text-left transition-colors ${
                  selected
                    ? 'bg-slate-700/60 text-cyan-400'
                    : 'text-slate-200 hover:bg-slate-700/60'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {selected && <Check size={13} className="flex-shrink-0" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function SummarySubfield({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-300 mb-1.5">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={2}
        className={textareaClass}
      />
    </div>
  )
}

export default function IncidentReport({ navigate }: Props) {
  const scenario = activeScenario()
  const cfg = scenario.incidentReport

  // Hooks must be called unconditionally.
  const [asset, setAsset] = useState(cfg?.prefill.affectedAsset ?? '')
  const [summaryWhat, setSummaryWhat] = useState(cfg?.prefill.incidentSummaryWhat ?? '')
  const [summaryAccessed, setSummaryAccessed] = useState(
    cfg?.prefill.incidentSummaryAccessed ?? '',
  )
  const [summaryImpact, setSummaryImpact] = useState(cfg?.prefill.incidentSummaryImpact ?? '')
  const [confidence, setConfidence] = useState(cfg?.prefill.confidence ?? 'High')
  const [inherentRisk, setInherentRisk] = useState(cfg?.prefill.inherentRisk ?? 'High')
  const [findings, setFindings] = useState(cfg?.prefill.findings ?? '')
  const [rootCause, setRootCause] = useState(cfg?.prefill.rootCause ?? '')
  const [containment, setContainment] = useState(cfg?.prefill.containment ?? '')

  if (!cfg) {
    return (
      <div className="p-8 text-center text-slate-400 text-sm">
        No incident report is configured for the active scenario.
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100vh-56px)]">
      {/* Nav bar */}
      <div className="flex-shrink-0 flex items-center gap-2 px-4 py-2 border-b border-slate-800/60 bg-slate-900/20">
        <button
          onClick={() => navigate({ view: 'home' })}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
        >
          <ArrowLeft size={12} />
          Home
        </button>
        <ChevronRight size={11} className="text-slate-700" />
        <span className="text-xs text-slate-500">{cfg.pageTitle}</span>
        <ChevronRight size={11} className="text-slate-700" />
        <MonoText className="text-xs" dim>
          {cfg.ticketId}
        </MonoText>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-[960px] mx-auto px-6 py-6 pb-16">
          {/* Page header */}
          <div className="mb-6 pb-5 border-b border-slate-800">
            <div className="flex items-start gap-3 flex-wrap">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap mb-2">
                  <h1 className="text-2xl font-bold text-white leading-tight">
                    {cfg.pageTitle}
                  </h1>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-red-500/15 text-red-400 border border-red-500/30">
                    <ShieldAlert size={11} className="mr-1" />
                    P2 ACTIVE
                  </span>
                  <MonoText className="text-sm" dim>
                    {cfg.ticketId}
                  </MonoText>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {cfg.instructions}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            {/* Affected Asset */}
            <div className={`${S.card} p-5`}>
              <FieldLabel required>{cfg.fieldLabels.affectedAsset}</FieldLabel>
              <Dropdown
                value={asset}
                onChange={setAsset}
                options={cfg.assetOptions.map((opt) => ({ value: opt.id, label: opt.label }))}
              />
              <p className="text-xs text-slate-500 mt-2 flex items-start gap-1.5">
                <Info size={11} className="flex-shrink-0 mt-px" />
                <span>
                  File one report per primary affected identity. Downstream SaaS impact goes in
                  Investigation Findings.
                </span>
              </p>
            </div>

            {/* Incident Summary — three sub-fields */}
            <div className={`${S.card} p-5`}>
              <FieldLabel required>{cfg.fieldLabels.incidentSummary}</FieldLabel>
              <div className="space-y-4 mt-2">
                <SummarySubfield
                  label="What happened?"
                  value={summaryWhat}
                  onChange={setSummaryWhat}
                />
                <SummarySubfield
                  label="What did the attacker access?"
                  value={summaryAccessed}
                  onChange={setSummaryAccessed}
                />
                <SummarySubfield
                  label="What's the business impact?"
                  value={summaryImpact}
                  onChange={setSummaryImpact}
                />
              </div>
            </div>

            {/* Confidence + Inherent Risk (side by side) */}
            <div className="grid grid-cols-2 gap-5">
              <div className={`${S.card} p-5`}>
                <FieldLabel required>{cfg.fieldLabels.confidence}</FieldLabel>
                <Dropdown
                  value={confidence}
                  onChange={setConfidence}
                  options={[
                    { value: 'Low', label: 'Low' },
                    { value: 'Medium', label: 'Medium' },
                    { value: 'High', label: 'High' },
                  ]}
                />
              </div>
              <div className={`${S.card} p-5`}>
                <FieldLabel required>{cfg.fieldLabels.inherentRisk}</FieldLabel>
                <Dropdown
                  value={inherentRisk}
                  onChange={setInherentRisk}
                  options={[
                    { value: 'Low', label: 'Low' },
                    { value: 'Medium', label: 'Medium' },
                    { value: 'High', label: 'High' },
                    { value: 'Critical', label: 'Critical' },
                  ]}
                />
              </div>
            </div>

            {/* Investigation Findings */}
            <div className={`${S.card} p-5`}>
              <FieldLabel required>{cfg.fieldLabels.findings}</FieldLabel>
              <textarea
                value={findings}
                onChange={(e) => setFindings(e.target.value)}
                rows={18}
                className={textareaClass}
              />
              <p className="text-xs text-slate-500 mt-2 flex items-start gap-1.5">
                <Info size={11} className="flex-shrink-0 mt-px" />
                <span>
                  Walk through the attack chain chronologically: what the attacker did, in what
                  order, with what evidence. Cite timestamps, IPs, and rule IDs from the SIEM.
                </span>
              </p>
            </div>

            {/* Root Cause */}
            <div className={`${S.card} p-5`}>
              <FieldLabel required>{cfg.fieldLabels.rootCause}</FieldLabel>
              <textarea
                value={rootCause}
                onChange={(e) => setRootCause(e.target.value)}
                rows={8}
                className={textareaClass}
              />
              <p className="text-xs text-slate-500 mt-2">
                Why was this possible? Identify the controls that failed, not just the incident
                itself.
              </p>
            </div>

            {/* Containment */}
            <div className={`${S.card} p-5`}>
              <FieldLabel required>{cfg.fieldLabels.containment}</FieldLabel>
              <textarea
                value={containment}
                onChange={(e) => setContainment(e.target.value)}
                rows={14}
                className={textareaClass}
              />
              <p className="text-xs text-slate-500 mt-2 flex items-start gap-1.5">
                <AlertTriangle size={11} className="flex-shrink-0 mt-px text-yellow-400" />
                <span>
                  Group by urgency (Immediate, Short-term, Policy). Some actions, like killing a
                  mail-forwarding rule, don't survive a password reset.
                </span>
              </p>
            </div>

            {/* Submit */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <CheckCircle size={11} className="text-emerald-400" />
                Report will be routed to Priya Menon for review and escalation.
              </div>
              <button
                onClick={() => navigate({ view: 'shift-summary' })}
                className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold rounded transition-colors"
              >
                <Send size={13} />
                Submit Incident Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
