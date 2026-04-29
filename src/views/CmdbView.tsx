import { useState } from 'react'
import {
  ArrowLeft,
  ChevronRight,
  Search,
  Download,
  Globe,
  Lock,
  Shield,
  Database,
  ChevronDown,
  Cloud,
} from 'lucide-react'
import type { ViewState } from '../types'
import { S } from '../styles'
import { activeScenario } from '../scenarios'

interface Props {
  navigate: (vs: ViewState) => void
}

// ── Asset type definitions ───────────────────────────────────────────────────

type Tier = 1 | 2 | 3 | 4
type ExposureType = 'Internet-facing' | 'Internal' | 'Isolated' | 'Cloud-only' | 'N/A'
type CloudProvider = 'AWS' | 'Azure' | 'GCP' | null

interface CmdbRow {
  id: string
  name: string
  type: string
  environment: string
  tier: Tier
  owner: string
  exposure: ExposureType
  lastUpdated: string
  hasFindings: boolean // red dot indicator
  navigable: boolean   // whether clicking opens an asset detail
  cloud: CloudProvider
}

// ── Table data ───────────────────────────────────────────────────────────────

const CMDB_ROWS: CmdbRow[] = [
  // ── Log4Shell scenario assets (navigable) ─────────────────────────────────
  {
    id: 'core-banking-txn-svc',
    name: 'core-banking-txn-svc',
    type: 'Microservice',
    environment: 'Production',
    tier: 1,
    owner: 'Core Banking Engineering',
    exposure: 'Internet-facing',
    lastUpdated: '2026-04-12',
    hasFindings: true,
    navigable: true,
    cloud: null,
  },
  {
    id: 'customer-portal-web',
    name: 'customer-portal-web',
    type: 'Web Application',
    environment: 'Production',
    tier: 1,
    owner: 'Digital Banking',
    exposure: 'Internet-facing',
    lastUpdated: '2026-04-12',
    hasFindings: true,
    navigable: true,
    cloud: null,
  },
  {
    id: 'internal-wiki-confluence',
    name: 'internal-wiki-confluence',
    type: 'Web Application',
    environment: 'Production',
    tier: 3,
    owner: 'IT Operations',
    exposure: 'Internal',
    lastUpdated: '2026-04-12',
    hasFindings: true,
    navigable: true,
    cloud: null,
  },
  {
    id: 'marketing-microsite',
    name: 'marketing-microsite',
    type: 'Web Application',
    environment: 'Production',
    tier: 4,
    owner: 'Marketing / Digital',
    exposure: 'Internet-facing',
    lastUpdated: '2026-04-12',
    hasFindings: true,
    navigable: true,
    cloud: null,
  },
  {
    id: 'legacy-reporting-server',
    name: 'legacy-reporting-server',
    type: 'Server',
    environment: 'Production',
    tier: 3,
    owner: 'Finance / Regulatory Reporting',
    exposure: 'Isolated',
    lastUpdated: '2026-04-12',
    hasFindings: true,
    navigable: true,
    cloud: null,
  },
  {
    id: 'payroll-system',
    name: 'payroll-system',
    type: 'Web Application',
    environment: 'Production',
    tier: 2,
    owner: 'HR Operations',
    exposure: 'Internal',
    lastUpdated: '2026-04-12',
    hasFindings: true,
    navigable: true,
    cloud: null,
  },
  {
    id: 'dev-test-sandbox-01',
    name: 'dev-test-sandbox-01',
    type: 'Server',
    environment: 'Development',
    tier: 4,
    owner: 'AppSec / Engineering',
    exposure: 'Internal',
    lastUpdated: '2026-04-12',
    hasFindings: true,
    navigable: true,
    cloud: null,
  },
  // ── Additional depth assets (non-navigable) ───────────────────────────────
  {
    id: 'prod-aurora-banking-cluster',
    name: 'prod-aurora-banking-cluster',
    type: 'Database',
    environment: 'Production',
    tier: 1,
    owner: 'Payments Platform',
    exposure: 'Internal',
    lastUpdated: '2026-04-11',
    hasFindings: false,
    navigable: false,
    cloud: 'AWS',
  },
  {
    id: 's3-customer-statements-prod',
    name: 's3-customer-statements-prod',
    type: 'Cloud Resource (S3)',
    environment: 'Production',
    tier: 1,
    owner: 'Payments Platform',
    exposure: 'Internal',
    lastUpdated: '2026-04-10',
    hasFindings: false,
    navigable: false,
    cloud: 'AWS',
  },
  {
    id: 'lambda-fraud-detection',
    name: 'lambda-fraud-detection',
    type: 'Cloud Resource (Lambda)',
    environment: 'Production',
    tier: 1,
    owner: 'Risk & Fraud',
    exposure: 'Internal',
    lastUpdated: '2026-04-09',
    hasFindings: false,
    navigable: false,
    cloud: 'AWS',
  },
  {
    id: 'okta-prod-tenant',
    name: 'okta-prod-tenant',
    type: 'Identity Provider',
    environment: 'Production',
    tier: 1,
    owner: 'IT Security',
    exposure: 'Internet-facing',
    lastUpdated: '2026-04-08',
    hasFindings: false,
    navigable: false,
    cloud: null,
  },
  {
    id: 'entra-id-corporate',
    name: 'entra-id-corporate',
    type: 'Identity Provider',
    environment: 'Production',
    tier: 1,
    owner: 'IT Security',
    exposure: 'Internet-facing',
    lastUpdated: '2026-04-08',
    hasFindings: false,
    navigable: false,
    cloud: 'Azure',
  },
  {
    id: 'aws-prod-account-471',
    name: 'aws-prod-account-471',
    type: 'Cloud Account',
    environment: 'Production',
    tier: 1,
    owner: 'Cloud Platform',
    exposure: 'N/A',
    lastUpdated: '2026-04-12',
    hasFindings: false,
    navigable: false,
    cloud: 'AWS',
  },
  {
    id: 'eks-payments-prod-cluster',
    name: 'eks-payments-prod-cluster',
    type: 'Cloud Resource (EKS)',
    environment: 'Production',
    tier: 1,
    owner: 'Payments Platform',
    exposure: 'Internal',
    lastUpdated: '2026-04-09',
    hasFindings: false,
    navigable: false,
    cloud: 'AWS',
  },
  {
    id: 'rds-customer-portal-db',
    name: 'rds-customer-portal-db',
    type: 'Database',
    environment: 'Production',
    tier: 1,
    owner: 'Digital Experience',
    exposure: 'Internal',
    lastUpdated: '2026-04-12',
    hasFindings: false,
    navigable: false,
    cloud: 'AWS',
  },
  {
    id: 'azure-analytics-subscription',
    name: 'azure-analytics-subscription',
    type: 'Cloud Account',
    environment: 'Production',
    tier: 2,
    owner: 'Data Engineering',
    exposure: 'N/A',
    lastUpdated: '2026-04-10',
    hasFindings: false,
    navigable: false,
    cloud: 'Azure',
  },
  {
    id: 'splunk-siem-prod',
    name: 'splunk-siem-prod',
    type: 'Server',
    environment: 'Production',
    tier: 2,
    owner: 'Security Operations',
    exposure: 'Internal',
    lastUpdated: '2026-04-11',
    hasFindings: false,
    navigable: false,
    cloud: null,
  },
  {
    id: 'qualys-scanner-prod',
    name: 'qualys-scanner-prod',
    type: 'Server',
    environment: 'Production',
    tier: 2,
    owner: 'Security Operations',
    exposure: 'Internal',
    lastUpdated: '2026-04-12',
    hasFindings: false,
    navigable: false,
    cloud: null,
  },
  {
    id: 'vpn-concentrator-01',
    name: 'vpn-concentrator-01',
    type: 'Network Device',
    environment: 'Production',
    tier: 2,
    owner: 'IT Operations',
    exposure: 'Internet-facing',
    lastUpdated: '2026-04-09',
    hasFindings: false,
    navigable: false,
    cloud: null,
  },
  {
    id: 'jenkins-build-prod',
    name: 'jenkins-build-prod',
    type: 'Server',
    environment: 'Production',
    tier: 3,
    owner: 'Platform Engineering',
    exposure: 'Internal',
    lastUpdated: '2026-04-08',
    hasFindings: false,
    navigable: false,
    cloud: null,
  },
  {
    id: 'aws-dev-account-882',
    name: 'aws-dev-account-882',
    type: 'Cloud Account',
    environment: 'Development',
    tier: 4,
    owner: 'Cloud Platform',
    exposure: 'N/A',
    lastUpdated: '2026-04-11',
    hasFindings: false,
    navigable: false,
    cloud: 'AWS',
  },
  {
    id: 'corp-fileshare-01',
    name: 'corp-fileshare-01',
    type: 'Server',
    environment: 'Production',
    tier: 3,
    owner: 'IT Operations',
    exposure: 'Internal',
    lastUpdated: '2026-04-07',
    hasFindings: false,
    navigable: false,
    cloud: null,
  },
]

// ── Facet sidebar data ───────────────────────────────────────────────────────

const FACETS = [
  {
    label: 'Environment',
    items: [
      { name: 'Production', count: 147 },
      { name: 'Staging', count: 38 },
      { name: 'Development', count: 52 },
      { name: 'DR', count: 10 },
    ],
  },
  {
    label: 'Asset Type',
    items: [
      { name: 'Server', count: 84 },
      { name: 'Database', count: 23 },
      { name: 'Web Application', count: 31 },
      { name: 'Microservice', count: 47 },
      { name: 'Container', count: 18 },
      { name: 'Cloud Resource', count: 44 },
    ],
  },
  {
    label: 'Business Criticality',
    items: [
      { name: 'Tier 1 — Revenue Critical', count: 12 },
      { name: 'Tier 2 — Business Critical', count: 38 },
      { name: 'Tier 3 — Operational', count: 89 },
      { name: 'Tier 4 — Non-essential', count: 108 },
    ],
  },
  {
    label: 'Cloud Provider',
    items: [
      { name: 'AWS', count: 32 },
      { name: 'Azure', count: 12 },
      { name: 'On-prem', count: 203 },
    ],
  },
  {
    label: 'Compliance Scope',
    items: [
      { name: 'PCI-DSS', count: 24 },
      { name: 'SOX', count: 38 },
      { name: 'GLBA', count: 41 },
      { name: 'None', count: 144 },
    ],
  },
]

// ── Sub-components ───────────────────────────────────────────────────────────

function TierBadge({ tier }: { tier: Tier }) {
  const styles: Record<Tier, string> = {
    1: 'bg-red-500/15 text-red-400 border border-red-500/25',
    2: 'bg-orange-500/15 text-orange-300 border border-orange-500/25',
    3: 'bg-slate-700/60 text-slate-400 border border-slate-700',
    4: 'bg-slate-800/80 text-slate-500 border border-slate-700/60',
  }
  const labels: Record<Tier, string> = {
    1: 'Tier 1',
    2: 'Tier 2',
    3: 'Tier 3',
    4: 'Tier 4',
  }
  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium font-mono ${styles[tier]}`}>
      {labels[tier]}
    </span>
  )
}

function ExposureBadge({ exposure }: { exposure: ExposureType }) {
  if (exposure === 'Internet-facing') {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-orange-400">
        <Globe size={10} className="flex-shrink-0" />
        Internet-facing
      </span>
    )
  }
  if (exposure === 'Internal') {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
        <Lock size={10} className="flex-shrink-0" />
        Internal
      </span>
    )
  }
  if (exposure === 'Isolated') {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-blue-400">
        <Shield size={10} className="flex-shrink-0" />
        Isolated
      </span>
    )
  }
  if (exposure === 'Cloud-only') {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-cyan-400">
        <Cloud size={10} className="flex-shrink-0" />
        Cloud-only
      </span>
    )
  }
  return <span className="text-xs text-slate-600">—</span>
}

function CloudBadge({ provider }: { provider: CloudProvider }) {
  if (!provider) return null
  return (
    <span
      className="inline-flex items-center ml-1.5 px-1 py-px rounded text-[10px] font-mono leading-none bg-slate-700/80 text-slate-300 border border-slate-600"
    >
      {provider}
    </span>
  )
}

function FacetSection({ label, items }: { label: string; items: { name: string; count: number }[] }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="border-b border-slate-800 last:border-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider hover:text-slate-300 transition-colors"
      >
        {label}
        <ChevronDown
          size={12}
          className={`text-slate-600 transition-transform ${open ? '' : '-rotate-90'}`}
        />
      </button>
      {open && (
        <div className="px-3 pb-2.5 space-y-1">
          {items.map((item) => (
            <label
              key={item.name}
              className="flex items-center justify-between gap-2 cursor-pointer group"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <input
                  type="checkbox"
                  className="w-3 h-3 rounded bg-slate-800 border border-slate-600 accent-cyan-500 cursor-pointer flex-shrink-0"
                  defaultChecked
                  readOnly
                />
                <span className="text-xs text-slate-500 group-hover:text-slate-300 transition-colors truncate">
                  {item.name}
                </span>
              </div>
              <span className="text-xs text-slate-600 font-mono flex-shrink-0">{item.count}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Main view ────────────────────────────────────────────────────────────────

export default function CmdbView({ navigate }: Props) {
  const [query, setQuery] = useState('')

  const scenario = activeScenario()
  // AssetDetail is Log4Shell-only; suppress row navigation in other scenarios.
  const rowsAreNavigable = scenario.scenarioId === 'log4shell'
  const additionRows: CmdbRow[] = scenario.cmdbAdditions.map((a) => ({
    id: a.id,
    name: a.name,
    type: a.type,
    environment: a.environment,
    tier: a.tier,
    owner: a.owner,
    exposure: a.exposure as ExposureType,
    lastUpdated: a.lastUpdated,
    hasFindings: a.hasFindings,
    navigable: false,
    cloud: a.cloud as CloudProvider,
  }))
  const baseRows: CmdbRow[] = rowsAreNavigable
    ? CMDB_ROWS
    : CMDB_ROWS.map((r) => ({ ...r, navigable: false }))
  const allRows: CmdbRow[] = [...baseRows, ...additionRows]

  const filtered = query.trim()
    ? allRows.filter((r) =>
        r.name.toLowerCase().includes(query.toLowerCase()) ||
        r.type.toLowerCase().includes(query.toLowerCase()) ||
        r.owner.toLowerCase().includes(query.toLowerCase())
      )
    : allRows

  const handleRowClick = (row: CmdbRow) => {
    // AssetDetail renders Log4Shell-specific data — only navigate in that scenario.
    if (scenario.scenarioId !== 'log4shell') return
    if (row.navigable) {
      navigate({ view: 'asset-detail', assetId: row.id, fromFindingId: null })
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-56px)]">
      {/* ── Nav bar ─────────────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 flex items-center gap-2 px-4 py-2 border-b border-slate-800/60 bg-slate-900/20">
        <button
          onClick={() => navigate({ view: 'home' })}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
        >
          <ArrowLeft size={12} />
          Home
        </button>
        <ChevronRight size={11} className="text-slate-700" />
        <span className="text-xs text-slate-500">CMDB</span>
      </div>

      {/* ── Sidebar + content ───────────────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0">
        {/* ── Left facet sidebar ──────────────────────────────────────────── */}
        <div className="w-[200px] flex-shrink-0 bg-slate-900/70 border-r border-slate-800 flex flex-col overflow-y-auto">
          <div className="px-3 py-2.5 border-b border-slate-800">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Database size={12} className="text-slate-400" />
              <span className="text-xs font-bold text-slate-300">Asset Filters</span>
            </div>
            <div className="text-xs text-slate-500">247 total assets</div>
          </div>
          {FACETS.map((f) => (
            <FacetSection key={f.label} label={f.label} items={f.items} />
          ))}
        </div>

        {/* ── Main content ────────────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-950">
          {/* Page header + search toolbar */}
          <div className="flex-shrink-0 px-5 pt-4 pb-3 border-b border-slate-800 bg-slate-900/30">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h1 className="text-base font-bold text-slate-100 leading-tight">
                  Asset Inventory
                </h1>
                <p className="text-xs text-slate-500 mt-0.5 font-mono">
                  Meridian Financial · 247 assets
                </p>
              </div>
              <button className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-300 rounded transition-colors">
                <Download size={12} />
                Export
              </button>
            </div>

            {/* Search + filter chips */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1 max-w-md">
                <Search
                  size={12}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by asset name, owner, IP, or tag..."
                  className="w-full bg-slate-800 border border-slate-700 rounded pl-7 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600/20"
                />
              </div>
              <div className="flex items-center gap-1.5">
                {['All Environments', 'All Criticality', 'All Owners', 'All Asset Types'].map(
                  (chip) => (
                    <button
                      key={chip}
                      className="px-2.5 py-1 bg-slate-800 border border-slate-700 hover:border-slate-600 text-xs text-slate-400 hover:text-slate-300 rounded transition-colors whitespace-nowrap"
                    >
                      {chip}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          {/* ── Table ───────────────────────────────────────────────────────── */}
          <div className="flex-1 overflow-y-auto min-h-0">
            {/* Result count */}
            <div className="px-5 py-1.5 flex items-center gap-3 border-b border-slate-800/60 bg-slate-900/20">
              <span className="text-xs text-slate-500">
                {filtered.length} assets
                {query && (
                  <span className="text-slate-600"> · filtered by "{query}"</span>
                )}
              </span>
              {filtered.some((r) => r.hasFindings) && (
                <span className="flex items-center gap-1 text-xs text-red-400/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                  Active findings
                </span>
              )}
            </div>

            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700/60 bg-slate-900/50">
                  <th className={`${S.tableHeader} pl-5 w-8`} />
                  <th className={`${S.tableHeader} pl-2`}>Asset Name</th>
                  <th className={S.tableHeader}>Type</th>
                  <th className={S.tableHeader}>Environment</th>
                  <th className={S.tableHeader}>Criticality</th>
                  <th className={S.tableHeader}>Owner</th>
                  <th className={S.tableHeader}>Exposure</th>
                  <th className={`${S.tableHeader} pr-5`}>Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row, i) => (
                  <tr
                    key={row.id}
                    onClick={() => handleRowClick(row)}
                    className={`border-b border-slate-800/50 transition-colors ${
                      row.navigable
                        ? 'cursor-pointer hover:bg-slate-800/40'
                        : 'cursor-default hover:bg-slate-800/20'
                    } ${i % 2 === 1 ? 'bg-slate-900/20' : ''}`}
                  >
                    {/* Finding dot */}
                    <td className="py-2 pl-5 w-8 align-middle">
                      {row.hasFindings ? (
                        <span
                          className="block w-1.5 h-1.5 rounded-full bg-red-400"
                          title="Active findings"
                        />
                      ) : (
                        <span className="block w-1.5 h-1.5" />
                      )}
                    </td>

                    {/* Asset name */}
                    <td className="py-2 pl-2 pr-3 align-middle">
                      <div className="flex items-center gap-0.5">
                        <span
                          className={`font-mono text-xs ${
                            row.navigable
                              ? 'text-cyan-400 group-hover:text-cyan-300'
                              : 'text-slate-300'
                          }`}
                        >
                          {row.name}
                        </span>
                        {row.cloud && <CloudBadge provider={row.cloud} />}
                      </div>
                    </td>

                    {/* Type */}
                    <td className="py-2 px-3 align-middle">
                      <span className="text-xs text-slate-400">{row.type}</span>
                    </td>

                    {/* Environment */}
                    <td className="py-2 px-3 align-middle">
                      <span
                        className={`text-xs font-mono ${
                          row.environment === 'Production'
                            ? 'text-slate-300'
                            : row.environment === 'Development'
                            ? 'text-slate-500'
                            : 'text-slate-500'
                        }`}
                      >
                        {row.environment}
                      </span>
                    </td>

                    {/* Criticality */}
                    <td className="py-2 px-3 align-middle">
                      <TierBadge tier={row.tier} />
                    </td>

                    {/* Owner */}
                    <td className="py-2 px-3 align-middle">
                      <span className="text-xs text-slate-400">{row.owner}</span>
                    </td>

                    {/* Exposure */}
                    <td className="py-2 px-3 align-middle">
                      <ExposureBadge exposure={row.exposure} />
                    </td>

                    {/* Last Updated */}
                    <td className="py-2 px-3 pr-5 align-middle">
                      <span className="font-mono text-xs text-slate-500">{row.lastUpdated}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
