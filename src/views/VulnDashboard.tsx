import { useMemo, useState } from 'react'
import {
  ChevronDown,
  ChevronRight,
  Filter,
  Download,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowLeft,
} from 'lucide-react'
import type { Finding, ViewState } from '../types'
import { FINDINGS } from '../data'
import { activeScenario } from '../scenarios'
import SeverityBadge from '../components/SeverityBadge'
import { S } from '../styles'

interface Props {
  navigate: (vs: ViewState) => void
}

function FilterSection({
  title,
  items,
}: {
  title: string
  items: { label: string; count: number; checked?: boolean }[]
}) {
  const [open, setOpen] = useState(true)
  return (
    <div className="border-b border-slate-800/80 py-2.5">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between w-full px-3 mb-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider hover:text-slate-400 transition-colors"
      >
        {title}
        {open ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
      </button>
      {open && (
        <div className="space-y-0.5 px-3">
          {items.map((item) => (
            <label key={item.label} className="flex items-center gap-2 py-0.5 cursor-pointer group">
              <input
                type="checkbox"
                defaultChecked={item.checked ?? true}
                className="w-3 h-3 rounded accent-cyan-500 flex-shrink-0"
              />
              <span className="text-xs text-slate-300 group-hover:text-slate-200 flex-1 transition-colors leading-none">
                {item.label}
              </span>
              <span className="text-xs text-slate-600 font-mono">{item.count}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

function topCountsBy<T>(items: T[], key: (t: T) => string, limit: number): { label: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const item of items) {
    const k = key(item)
    counts.set(k, (counts.get(k) ?? 0) + 1)
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([label, count]) => ({ label, count }))
}

export default function VulnDashboard({ navigate }: Props) {
  const scenario = activeScenario()
  const isLog4shell = scenario.scenarioId === 'log4shell'
  const findings: Finding[] = scenario.findings ?? FINDINGS
  const vulnConfig = scenario.vulnDashboard

  const stats = useMemo(() => {
    const critical = findings.filter((f) => f.scannerSeverity === 'Critical').length
    const high = findings.filter((f) => f.scannerSeverity === 'High').length
    const medium = findings.filter((f) => f.scannerSeverity === 'Medium').length
    const low = findings.filter((f) => f.scannerSeverity === 'Low').length
    const info = findings.filter((f) => f.scannerSeverity === 'Info').length
    const internet = findings.filter((f) => f.exposure === 'Internet-Facing').length
    const internal = findings.filter((f) => f.exposure === 'Internal').length
    const exploit = findings.filter((f) => f.exploitAvailable).length
    const topCves = topCountsBy(findings, (f) => f.cveId, 5)
    const topAssets = topCountsBy(findings, (f) => f.assetId, 6)
    return { critical, high, medium, low, info, internet, internal, exploit, topCves, topAssets }
  }, [findings])

  const toolbarHeadline = vulnConfig?.toolbarHeadline
    ?? `${isLog4shell ? '7' : findings.length} Log4Shell findings require analyst triage`
  const alertBanner = vulnConfig?.alertBanner ?? (isLog4shell
    ? {
        batchId: 'SC-20260412-0614',
        summary:
          '7 × CVE-2021-44228 (Log4Shell) detected overnight · SIEM correlation: 12 active exploitation attempts on core-banking-txn-svc',
        timestamp: '2026-04-12 06:14',
        critical: 0,
        high: 0,
      }
    : null)
  const lastScanTimestamp = vulnConfig?.lastScanTimestamp ?? '2026-04-12 06:14'

  const handleRowClick = (findingId: string) => {
    if (!isLog4shell) return
    navigate({ view: 'finding-detail', findingId })
  }

  return (
    <div className="flex flex-col h-[calc(100vh-56px)]">
      {/* ── Nav bar ────────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 flex items-center gap-2 px-4 py-2 border-b border-slate-800/60 bg-slate-900/20">
        <button
          onClick={() => navigate({ view: 'home' })}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
        >
          <ArrowLeft size={12} />
          Home
        </button>
        <ChevronRight size={11} className="text-slate-700" />
        <span className="text-xs text-slate-500">Vulnerability Dashboard</span>
      </div>

      {/* ── Filter sidebar + table ──────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0">
      <aside className="w-[210px] flex-shrink-0 border-r border-slate-800 bg-slate-900/50 overflow-y-auto">
        <div className="flex items-center gap-2 px-3 py-2.5 border-b border-slate-800">
          <Filter size={11} className="text-slate-500" />
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Filters
          </span>
          <button className="ml-auto text-xs text-cyan-500 hover:text-cyan-400 transition-colors">
            Clear all
          </button>
        </div>

        <FilterSection
          title="Severity"
          items={[
            { label: 'Critical', count: stats.critical },
            { label: 'High', count: stats.high },
            { label: 'Medium', count: stats.medium },
            { label: 'Low', count: stats.low, checked: stats.low > 0 },
            { label: 'Info', count: stats.info, checked: false },
          ]}
        />
        <FilterSection
          title="Exposure"
          items={[
            { label: 'Internet-Facing', count: stats.internet },
            { label: 'Internal', count: stats.internal },
          ]}
        />
        <FilterSection
          title="Exploit Status"
          items={[
            { label: 'Exploit Available', count: stats.exploit },
            { label: 'No Exploit', count: findings.length - stats.exploit, checked: false },
          ]}
        />
        <FilterSection
          title="CVE / Identifier"
          items={stats.topCves.map((c) => ({ label: c.label, count: c.count }))}
        />
        <FilterSection
          title="Affected Asset"
          items={stats.topAssets.map((a) => ({ label: a.label, count: a.count }))}
        />

        <div className="px-3 py-3 space-y-1.5">
          <button className="w-full bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-400 border border-cyan-600/30 rounded px-3 py-1.5 text-xs font-medium transition-colors">
            Apply Filters
          </button>
        </div>
      </aside>

      {/* ── Main table area ─────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Toolbar */}
        <div className="flex-shrink-0 flex items-center gap-3 px-4 py-2.5 border-b border-slate-800 bg-slate-900/30 flex-wrap">
          <span className="text-sm font-medium text-slate-200">
            {findings.length}
            <span className="text-slate-500 font-normal"> findings</span>
          </span>
          <div className="flex items-center gap-1.5">
            <span className={S.badge.red}>{stats.critical} Critical</span>
            <span className={S.badge.orange}>{stats.high} High</span>
            <span className={S.badge.yellow}>{stats.medium} Medium</span>
          </div>

          <div className="h-3.5 w-px bg-slate-700" />

          <div className="flex items-center gap-1.5">
            <AlertTriangle
              size={11}
              className={isLog4shell ? 'text-red-400' : 'text-slate-500'}
            />
            <span className="text-xs text-slate-400">{toolbarHeadline}</span>
          </div>

          <div className="flex-1" />

          <button className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-300 transition-colors px-2 py-1 rounded hover:bg-slate-800">
            <Download size={11} />
            Export CSV
          </button>
        </div>

        {/* Batch alert bar (Log4Shell only by default) */}
        {alertBanner && (
          <div className="flex-shrink-0 flex items-center gap-3 px-4 py-2 bg-red-500/5 border-b border-red-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
            <span className="text-xs text-red-300 font-medium">
              Active batch: {alertBanner.batchId}
            </span>
            <span className="text-xs text-slate-500">·</span>
            <span className="text-xs text-slate-400">{alertBanner.summary}</span>
            <span className="ml-auto font-mono text-xs text-slate-500">{alertBanner.timestamp}</span>
          </div>
        )}

        {/* Table */}
        <div className="flex-1 overflow-auto">
          <table className="w-full border-collapse" style={{ minWidth: '960px' }}>
            <thead className="sticky top-0 z-10">
              <tr className="bg-slate-950 border-b border-slate-700">
                <th className={S.tableHeader} style={{ width: '150px' }}>
                  CVE ID
                </th>
                <th className={S.tableHeader}>Finding</th>
                <th className={S.tableHeader} style={{ width: '220px' }}>
                  Affected Asset
                </th>
                <th className={S.tableHeader} style={{ width: '115px' }}>
                  Severity
                </th>
                <th className={S.tableHeader} style={{ width: '120px' }}>
                  Exposure
                </th>
                <th className={`${S.tableHeader} text-center`} style={{ width: '68px' }}>
                  Exploit
                </th>
                <th className={S.tableHeader} style={{ width: '132px' }}>
                  First Detected
                </th>
                <th className={S.tableHeader} style={{ width: '110px' }}>
                  Mitigations
                </th>
              </tr>
            </thead>
            <tbody>
              {findings.map((finding, i) => {
                const isLog4j = finding.cveId === 'CVE-2021-44228'
                const rowInteractive = isLog4shell
                  ? 'hover:bg-slate-800/40 transition-colors cursor-pointer'
                  : 'hover:bg-slate-800/40 transition-colors'
                const rowBase =
                  i % 2 === 0
                    ? `border-b border-slate-800/60 ${rowInteractive}`
                    : `bg-slate-900/30 border-b border-slate-800/60 ${rowInteractive}`
                const rowHighlight = isLog4j ? 'border-l-2 border-l-red-500/50' : ''

                return (
                  <tr
                    key={finding.id}
                    className={`${rowBase} ${rowHighlight}`}
                    onClick={() => handleRowClick(finding.id)}
                  >
                    {/* CVE ID */}
                    <td className="px-3 py-2.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-mono text-xs text-slate-200">{finding.cveId}</span>
                        {isLog4j && (
                          <span className="text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/25 rounded px-1 py-px inline-block w-fit leading-4">
                            Log4Shell
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Finding name */}
                    <td className="px-3 py-2.5">
                      <span className="text-sm text-slate-200 leading-snug">{finding.name}</span>
                    </td>

                    {/* Affected Asset */}
                    <td className="px-3 py-2.5">
                      <span className="font-mono text-xs text-cyan-400 hover:text-cyan-300 transition-colors">
                        {finding.assetId}
                      </span>
                    </td>

                    {/* Severity */}
                    <td className="px-3 py-2.5">
                      <SeverityBadge
                        severity={finding.scannerSeverity}
                        score={finding.scannerScore}
                      />
                    </td>

                    {/* Exposure */}
                    <td className="px-3 py-2.5">
                      <span
                        className={`text-xs font-medium ${
                          finding.exposure === 'Internet-Facing'
                            ? 'text-orange-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {finding.exposure === 'Internet-Facing' ? '↑ Internet' : 'Internal'}
                      </span>
                    </td>

                    {/* Exploit */}
                    <td className="px-3 py-2.5 text-center">
                      {finding.exploitAvailable ? (
                        <XCircle size={13} className="text-red-400 mx-auto" />
                      ) : (
                        <span className="text-slate-700 text-xs">—</span>
                      )}
                    </td>

                    {/* First Detected */}
                    <td className="px-3 py-2.5">
                      <span className="font-mono text-xs text-slate-500">
                        {finding.firstDetected}
                      </span>
                    </td>

                    {/* Mitigations */}
                    <td className="px-3 py-2.5">
                      {finding.mitigationsDetected ? (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded px-1.5 py-0.5 font-medium whitespace-nowrap">
                          <CheckCircle size={10} />
                          Detected
                        </span>
                      ) : (
                        <span className="text-xs text-slate-700">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 flex items-center gap-4 px-4 py-2 border-t border-slate-800 bg-slate-900/30">
          <span className="text-xs text-slate-600">
            Showing {findings.length} of {findings.length} findings · Last scan: {lastScanTimestamp}
          </span>
        </div>
      </div>
      </div>
    </div>
  )
}
