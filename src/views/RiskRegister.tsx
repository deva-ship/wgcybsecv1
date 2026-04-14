import { useState } from 'react'
import {
  ChevronDown,
  ChevronRight,
  CheckCircle,
  AlertTriangle,
  Shield,
  Info,
  ArrowLeft,
  Send,
} from 'lucide-react'
import type { ViewState, Finding, Asset, Severity } from '../types'
import { LOG4J_FINDINGS, getAsset } from '../data'
import SeverityBadge from '../components/SeverityBadge'
import MonoText from '../components/MonoText'
import { S } from '../styles'

interface Props {
  navigate: (vs: ViewState) => void
}

// ─── Pre-filled data for marketing-microsite ───────────────────────────────

const MARKETING_PREFILL = {
  riskDescription:
    'marketing-microsite is protected by the JNDI lookup disable flag (-Dlog4j2.formatMsgNoLookups=true), applied via JVM configuration on 2026-03-05 (CHG-3847). The gap of CVE-2021-44228 (Log4Shell) creates a theoretical exploit path that is broken at step 3 of the exploit chain by the active mitigation, which could lead to website defacement or use as a malware staging host — but carries no direct financial, PII, or regulatory consequence given the asset\'s Tier 4 classification and absence of internal connectivity.',
  likelihood: 'Low',
  inherentRiskRating: 'Low',
  confidence: 'High',
  findingsWriteup:
    'CVE-2021-44228 (Log4Shell) detected by version scan on Log4j 2.14.1. Scanner rating of Critical 10 is based solely on version presence and does not account for configuration mitigations. The -Dlog4j2.formatMsgNoLookups=true JVM flag disables JNDI expression evaluation in Log4j, preventing the outbound JNDI callback required for exploitation. Without the callback to attacker-controlled LDAP infrastructure, the exploit chain cannot complete.\n\nMitigation deployment verified via CMDB change history (CHG-3847, AppSec / K. Walsh, 2026-03-05). Asset is Tier 4 (Non-essential), holds no customer or employee PII, processes no transactions, and has no connectivity to internal financial systems. Worst-case impact under full exploitation would be limited to reputational damage (defacement) or use as a malware staging host.\n\nWith the current mitigation in place, exploitation via Log4Shell is not feasible under current configuration. Scanner override is justified and documented.',
  controlsInPlace:
    '• JNDI lookup disabled via JVM flag -Dlog4j2.formatMsgNoLookups=true (CHG-3847, AppSec / K. Walsh, 2026-03-05)\n• Public data classification — no sensitive data stored on this asset\n• No authentication system; no session management; no internal system connections\n• CDN-hosted on Cloudflare; application server not directly internet-reachable',
  controlsNeeded:
    '• Upgrade Apache Log4j from 2.14.1 to 2.17.1+ to fully remediate CVE-2021-44228\n• Current flag mitigation is effective but is not a permanent fix — if the JVM flag is ever removed, risk returns to Critical\n• Schedule version upgrade in next planned release cycle (P3 priority)',
  owner: 'Marketing / Digital — Sofia Carvalho',
  remediationSla:
    '30 days — P3 priority. Effective mitigation in place. Upgrade to be included in next scheduled release cycle.',
}

// ─── Tier label helper ────────────────────────────────────────────────────

const TIER_LABELS: Record<number, string> = {
  1: 'Tier 1 — Revenue Critical',
  2: 'Tier 2 — Business Critical',
  3: 'Tier 3 — Operational',
  4: 'Tier 4 — Non-essential',
}

const TIER_COLORS: Record<number, string> = {
  1: S.badge.red,
  2: S.badge.orange,
  3: S.badge.yellow,
  4: S.badge.slate,
}

// ─── Field components ─────────────────────────────────────────────────────

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
      {children}
      {required && <span className="text-red-400 ml-1">*</span>}
    </label>
  )
}

function FilledTextarea({ value, rows = 3 }: { value: string; rows?: number }) {
  return (
    <textarea
      readOnly
      value={value}
      rows={rows}
      className="w-full bg-emerald-500/5 border border-emerald-500/25 rounded px-3 py-2.5 text-sm text-slate-200 leading-relaxed resize-none focus:outline-none font-sans"
    />
  )
}

function FilledInput({ value }: { value: string }) {
  return (
    <input
      readOnly
      value={value}
      className="w-full bg-emerald-500/5 border border-emerald-500/25 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none"
    />
  )
}

function EmptyTextarea({ placeholder, rows = 3 }: { placeholder: string; rows?: number }) {
  return (
    <textarea
      rows={rows}
      placeholder={placeholder}
      className="w-full bg-slate-800/60 border border-slate-700 rounded px-3 py-2.5 text-sm text-slate-500 placeholder-slate-600 leading-relaxed resize-none focus:outline-none focus:border-cyan-500/50"
    />
  )
}

function EmptySelect({ placeholder }: { placeholder: string }) {
  return (
    <select className="w-full bg-slate-800/60 border border-slate-700 rounded px-3 py-2 text-sm text-slate-500 focus:outline-none focus:border-cyan-500/50">
      <option value="">{placeholder}</option>
      <option>Critical</option>
      <option>High</option>
      <option>Medium</option>
      <option>Low</option>
    </select>
  )
}

function FilledSelect({
  value,
  severity,
}: {
  value: string
  severity?: Severity
}) {
  const colorMap: Record<string, string> = {
    Critical: 'text-red-400',
    High: 'text-orange-400',
    Medium: 'text-yellow-400',
    Low: 'text-blue-400',
    Negligible: 'text-slate-400',
    High_likelihood: 'text-orange-400',
    Low_likelihood: 'text-blue-400',
  }
  const cls = severity ? colorMap[severity] ?? '' : colorMap[value] ?? 'text-slate-200'

  return (
    <div className="w-full bg-emerald-500/5 border border-emerald-500/25 rounded px-3 py-2 text-sm">
      <span className={`font-semibold ${cls}`}>{value}</span>
    </div>
  )
}

// ─── Single accordion entry ───────────────────────────────────────────────

interface EntryProps {
  finding: Finding
  asset: Asset | undefined
  isOpen: boolean
  onToggle: () => void
  prefilled: boolean
}

function AccordionEntry({ finding, asset, isOpen, onToggle, prefilled }: EntryProps) {
  const tier = asset?.businessCriticalityTier ?? 4
  const tierLabel = TIER_LABELS[tier]
  const tierColor = TIER_COLORS[tier]

  return (
    <div
      className={`border rounded-lg overflow-hidden transition-all ${
        prefilled
          ? 'border-emerald-500/30 bg-emerald-500/3'
          : 'border-slate-800 bg-slate-900/40'
      }`}
    >
      {/* Header row */}
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-slate-800/30 transition-colors"
      >
        {isOpen ? (
          <ChevronDown size={14} className="text-slate-400 flex-shrink-0" />
        ) : (
          <ChevronRight size={14} className="text-slate-500 flex-shrink-0" />
        )}

        <MonoText className="text-sm flex-shrink-0">{finding.assetId}</MonoText>

        <span className={`border rounded px-1.5 py-0.5 text-xs font-medium flex-shrink-0 ${tierColor}`}>
          {tierLabel}
        </span>

        <SeverityBadge severity={finding.scannerSeverity} score={finding.scannerScore} />

        <span
          className={`text-xs flex-shrink-0 ${
            finding.exposure === 'Internet-Facing' ? 'text-orange-400' : 'text-slate-500'
          }`}
        >
          {finding.exposure}
        </span>

        <div className="flex-1" />

        {prefilled ? (
          <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded px-2 py-0.5 flex-shrink-0">
            <CheckCircle size={10} />
            Worked Example
          </span>
        ) : (
          <span className="text-xs text-slate-600 flex-shrink-0">Pending analyst input</span>
        )}
      </button>

      {/* Expanded form */}
      {isOpen && (
        <div className="px-5 pb-5 pt-1 border-t border-slate-800/60 space-y-4">
          {/* Atomic-parts template hint */}
          {prefilled && (
            <div className="flex items-start gap-2.5 bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3">
              <Info size={13} className="text-cyan-400 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-slate-400 leading-relaxed">
                <span className="text-cyan-400 font-semibold">Atomic-parts template: </span>
                <span className="italic text-slate-500">
                  "[asset] is protected by [control]. The gap of [vulnerability] creates [exposure]
                  which could lead to [business consequence]."
                </span>
                <span className="ml-1">
                  Use this structure in the Risk Description field. See the worked example below.
                </span>
              </div>
            </div>
          )}

          {/* Row 1: Risk Description (full width) */}
          <div>
            <FieldLabel required>Risk Description</FieldLabel>
            {prefilled ? (
              <FilledTextarea value={MARKETING_PREFILL.riskDescription} rows={4} />
            ) : (
              <EmptyTextarea
                placeholder={`[asset] is protected by [control]. The gap of [vulnerability] creates [exposure] which could lead to [business consequence].`}
                rows={3}
              />
            )}
          </div>

          {/* Row 2: Likelihood / Rating / Confidence */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <FieldLabel required>Likelihood</FieldLabel>
              {prefilled ? (
                <FilledSelect value={MARKETING_PREFILL.likelihood} />
              ) : (
                <EmptySelect placeholder="Select likelihood…" />
              )}
            </div>
            <div>
              <FieldLabel required>Inherent Risk Rating</FieldLabel>
              {prefilled ? (
                <FilledSelect value={MARKETING_PREFILL.inherentRiskRating} severity="Low" />
              ) : (
                <EmptySelect placeholder="Select rating…" />
              )}
            </div>
            <div>
              <FieldLabel required>Confidence</FieldLabel>
              {prefilled ? (
                <FilledSelect value={MARKETING_PREFILL.confidence} />
              ) : (
                <EmptySelect placeholder="Select confidence…" />
              )}
            </div>
          </div>

          {/* Row 3: Findings Writeup */}
          <div>
            <FieldLabel required>Findings Writeup</FieldLabel>
            {prefilled ? (
              <FilledTextarea value={MARKETING_PREFILL.findingsWriteup} rows={6} />
            ) : (
              <EmptyTextarea
                placeholder="Describe the vulnerability, scanner findings, and your contextual analysis…"
                rows={4}
              />
            )}
          </div>

          {/* Row 4: Controls In Place / Controls Needed */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>Controls In Place</FieldLabel>
              {prefilled ? (
                <FilledTextarea value={MARKETING_PREFILL.controlsInPlace} rows={4} />
              ) : (
                <EmptyTextarea placeholder="List existing controls…" rows={3} />
              )}
            </div>
            <div>
              <FieldLabel>Controls Needed</FieldLabel>
              {prefilled ? (
                <FilledTextarea value={MARKETING_PREFILL.controlsNeeded} rows={4} />
              ) : (
                <EmptyTextarea placeholder="List required remediations…" rows={3} />
              )}
            </div>
          </div>

          {/* Row 5: Owner / SLA */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel required>Owner</FieldLabel>
              {prefilled ? (
                <FilledInput value={MARKETING_PREFILL.owner} />
              ) : (
                <input
                  placeholder="Team / individual responsible"
                  className="w-full bg-slate-800/60 border border-slate-700 rounded px-3 py-2 text-sm text-slate-500 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50"
                />
              )}
            </div>
            <div>
              <FieldLabel required>Remediation SLA</FieldLabel>
              {prefilled ? (
                <FilledInput value={MARKETING_PREFILL.remediationSla} />
              ) : (
                <input
                  placeholder="e.g. 24 hours / 7 days / 30 days"
                  className="w-full bg-slate-800/60 border border-slate-700 rounded px-3 py-2 text-sm text-slate-500 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Main view ────────────────────────────────────────────────────────────

export default function RiskRegister({ navigate }: Props) {
  const [openEntries, setOpenEntries] = useState<Set<string>>(
    new Set(['finding-marketing-microsite']),
  )

  const toggleEntry = (id: string) => {
    setOpenEntries((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  // Order: Critical true-risk first, then High, then Low
  const ORDER = [
    'finding-core-banking',
    'finding-customer-portal',
    'finding-internal-wiki',
    'finding-payroll',
    'finding-marketing-microsite',
    'finding-legacy-reporting',
    'finding-dev-sandbox',
  ]
  const orderedFindings = ORDER.map((id) => LOG4J_FINDINGS.find((f) => f.id === id)).filter(
    (f): f is NonNullable<typeof f> => f !== undefined,
  )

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
        <span className="text-xs text-slate-500">Risk Register</span>
      </div>
      <div className="flex-1 overflow-y-auto">
    <div className="max-w-[1100px] mx-auto px-6 py-5 pb-12">

      {/* Header */}
      <div className="mb-6 pb-5 border-b border-slate-800">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Shield size={16} className="text-cyan-400" />
              <h1 className="text-xl font-bold text-white">Risk Register</h1>
              <span className="font-mono text-sm text-slate-500">SEC-5012</span>
            </div>
            <p className="text-sm text-slate-400 max-w-2xl">
              File one entry per Log4Shell-affected asset. Provide a risk description using the
              atomic-parts template, an inherent risk rating based on your contextual analysis (not
              just the scanner score), and a remediation SLA. The marketing-microsite entry below
              is a worked example.
            </p>
          </div>
          <div className="flex-shrink-0 text-right">
            <div className="text-xs text-slate-500 mb-1">Completion</div>
            <div className="flex items-center gap-2">
              <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '14%' }} />
              </div>
              <span className="text-xs text-slate-400">
                <span className="text-slate-200 font-medium">1</span> / 7
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Worked example callout */}
      <div className="mb-5 flex items-start gap-3 bg-slate-900 border border-cyan-500/20 rounded-lg px-4 py-3">
        <Info size={13} className="text-cyan-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-slate-400">
          <span className="text-cyan-400 font-semibold">How to use this form: </span>
          The <MonoText className="text-xs text-cyan-300">marketing-microsite</MonoText> entry is
          pre-filled as a worked example. It demonstrates the atomic-parts risk description format
          and shows how contextual analysis (JNDI mitigation, Tier 4 classification) justifies a
          downgrade from scanner-rated Critical 10 to Low. Use it as a reference for the other 6
          entries.
        </div>
      </div>

      {/* Accordion entries */}
      <div className="space-y-2.5 mb-8">
        {orderedFindings.map((finding) => {
          const asset = getAsset(finding.assetId)
          const isOpen = openEntries.has(finding.id)
          const isPrefilled = finding.id === 'finding-marketing-microsite'

          return (
            <AccordionEntry
              key={finding.id}
              finding={finding}
              asset={asset}
              isOpen={isOpen}
              onToggle={() => toggleEntry(finding.id)}
              prefilled={isPrefilled}
            />
          )
        })}
      </div>

      {/* Bottom notice */}
      <div className="mb-5 flex items-start gap-2 text-xs text-slate-500 bg-slate-900/50 border border-slate-800 rounded-lg px-4 py-3">
        <AlertTriangle size={11} className="text-yellow-400 flex-shrink-0 mt-0.5" />
        <span>
          Priya Menon (Senior Analyst) will review and co-sign this risk register before it is
          submitted to the CISO. Entries are auto-saved. All 7 entries must be completed before
          submission.
        </span>
      </div>

      {/* Submit button */}
      <div className="flex flex-col items-center gap-2">
        <button
          onClick={() => navigate({ view: 'shift-summary' })}
          className="flex items-center gap-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-lg px-8 py-3 text-sm transition-colors shadow-lg shadow-cyan-500/20"
        >
          <Send size={15} />
          Submit Risk Register for Review
        </button>
        <p className="text-xs text-slate-600">
          Priya Menon will review · Shift SEC-5012 will be marked complete
        </p>
      </div>
    </div>
      </div>
    </div>
  )
}
