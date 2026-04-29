import { useState } from 'react'
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Search,
  Users,
  User,
  Bot,
  Key,
  Zap,
  Check,
  X,
  AlertTriangle,
} from 'lucide-react'
import type { ViewState } from '../types'
import { S } from '../styles'
import { activeScenario } from '../scenarios'

interface Props {
  navigate: (vs: ViewState) => void
}

// ── Types ────────────────────────────────────────────────────────────────────

type IdentityType = 'Human User' | 'Service Account' | 'IAM Role' | 'Service Principal' | 'External User'
type Directory = 'Okta' | 'Entra ID' | 'AWS IAM (Prod)' | 'AWS IAM (Dev)' | 'Azure AD'
type PrivilegeLevel = 'Super Admin' | 'Admin' | 'Privileged' | 'Standard' | 'Service' | 'Service (read-only)'
type MfaStatus = 'enabled' | 'disabled' | 'na'
type IdentityStatus = 'Active' | 'Disabled' | 'Locked' | 'Stale'

interface IdentityRow {
  id: string
  identity: string
  type: IdentityType
  directory: Directory
  privilege: PrivilegeLevel
  privilegeNote?: string
  lastActive: string
  mfa: MfaStatus
  status: IdentityStatus
  staleDays?: number
  note?: string
  isExternal?: boolean
  isFocus?: boolean
  onClick?: ViewState
}

// ── Identity data ────────────────────────────────────────────────────────────

// Sofia's focus row is spliced in at this index when the identity scenario is active,
// placing her ~two-thirds down the list, after humans + service accounts but before IAM roles.
const SOFIA_INSERT_INDEX = 23

const IDENTITY_ROWS: IdentityRow[] = [
  // Human users
  {
    id: 'sramirez',
    identity: 's.ramirez@meridian.com',
    type: 'Human User',
    directory: 'Okta',
    privilege: 'Standard',
    lastActive: '2026-04-12 09:47',
    mfa: 'enabled',
    status: 'Active',
    note: 'Owner, Payments Platform',
  },
  {
    id: 'jokafor',
    identity: 'j.okafor@meridian.com',
    type: 'Human User',
    directory: 'Okta',
    privilege: 'Standard',
    lastActive: '2026-04-12 08:32',
    mfa: 'enabled',
    status: 'Active',
  },
  {
    id: 'rpatel',
    identity: 'r.patel@meridian.com',
    type: 'Human User',
    directory: 'Okta',
    privilege: 'Standard',
    lastActive: '2026-04-12 09:33',
    mfa: 'enabled',
    status: 'Active',
  },
  {
    id: 'kwalsh',
    identity: 'k.walsh@meridian.com',
    type: 'Human User',
    directory: 'Okta',
    privilege: 'Privileged',
    privilegeNote: 'AppSec',
    lastActive: '2026-04-12 07:15',
    mfa: 'enabled',
    status: 'Active',
  },
  {
    id: 'ntanaka',
    identity: 'n.tanaka@meridian.com',
    type: 'Human User',
    directory: 'Okta',
    privilege: 'Standard',
    lastActive: '2026-04-12 08:55',
    mfa: 'enabled',
    status: 'Active',
  },
  {
    id: 'asharma',
    identity: 'a.sharma@meridian.com',
    type: 'Human User',
    directory: 'Okta',
    privilege: 'Admin',
    privilegeNote: 'CISO',
    lastActive: '2026-04-12 06:58',
    mfa: 'enabled',
    status: 'Active',
  },
  {
    id: 'dolsen',
    identity: 'd.olsen@meridian.com',
    type: 'Human User',
    directory: 'Okta',
    privilege: 'Privileged',
    privilegeNote: 'Engineering Lead',
    lastActive: '2026-04-12 09:18',
    mfa: 'enabled',
    status: 'Active',
  },
  {
    id: 'mchen',
    identity: 'm.chen@meridian.com',
    type: 'Human User',
    directory: 'Okta',
    privilege: 'Privileged',
    privilegeNote: 'IT Ops',
    lastActive: '2026-04-12 09:12',
    mfa: 'enabled',
    status: 'Active',
  },
  {
    id: 'efernandez',
    identity: 'e.fernandez@meridian.com',
    type: 'Human User',
    directory: 'Okta',
    privilege: 'Standard',
    lastActive: '2026-04-12 09:02',
    mfa: 'enabled',
    status: 'Active',
  },
  {
    id: 'lpark',
    identity: 'l.park@meridian.com',
    type: 'Human User',
    directory: 'Okta',
    privilege: 'Standard',
    lastActive: '2026-04-11 17:43',
    mfa: 'enabled',
    status: 'Active',
  },
  {
    id: 'ghuang',
    identity: 'g.huang@meridian.com',
    type: 'Human User',
    directory: 'Okta',
    privilege: 'Standard',
    lastActive: '2026-04-12 07:44',
    mfa: 'enabled',
    status: 'Active',
  },
  {
    id: 'bosei',
    identity: 'b.osei@meridian.com',
    type: 'Human User',
    directory: 'Okta',
    privilege: 'Privileged',
    privilegeNote: 'Data Platform',
    lastActive: '2026-04-12 09:21',
    mfa: 'enabled',
    status: 'Active',
  },
  {
    id: 'jlindqvist',
    identity: 'j.lindqvist@meridian.com',
    type: 'Human User',
    directory: 'Okta',
    privilege: 'Standard',
    lastActive: '2026-04-12 08:11',
    mfa: 'enabled',
    status: 'Active',
  },
  {
    id: 'cmorales',
    identity: 'c.morales@meridian.com',
    type: 'Human User',
    directory: 'Okta',
    privilege: 'Standard',
    lastActive: '2026-04-11 16:45',
    mfa: 'enabled',
    status: 'Active',
  },
  {
    id: 'ext-consultant-03',
    identity: 'external_consultant_03@partner.io',
    type: 'External User',
    directory: 'Okta',
    privilege: 'Standard',
    lastActive: '2026-04-11 14:22',
    mfa: 'enabled',
    status: 'Active',
    isExternal: true,
  },
  {
    id: 'tkowalski',
    identity: 't.kowalski@meridian.com',
    type: 'Human User',
    directory: 'Okta',
    privilege: 'Standard',
    lastActive: '2026-01-08 11:30',
    mfa: 'disabled',
    status: 'Stale',
    staleDays: 95,
  },
  // Service accounts
  {
    id: 'svc-jenkins-deploy',
    identity: 'svc-jenkins-deploy',
    type: 'Service Account',
    directory: 'Entra ID',
    privilege: 'Privileged',
    lastActive: '2026-04-12 09:55',
    mfa: 'na',
    status: 'Active',
  },
  {
    id: 'svc-snowflake-etl',
    identity: 'svc-snowflake-etl',
    type: 'Service Account',
    directory: 'Entra ID',
    privilege: 'Privileged',
    lastActive: '2026-04-12 04:00',
    mfa: 'na',
    status: 'Active',
  },
  {
    id: 'svc-qualys-scanner',
    identity: 'svc-qualys-scanner',
    type: 'Service Account',
    directory: 'AWS IAM (Prod)',
    privilege: 'Privileged',
    lastActive: '2026-04-12 03:42',
    mfa: 'na',
    status: 'Active',
    note: 'Owned by Security Operations',
  },
  {
    id: 'svc-monitoring-prod',
    identity: 'svc-monitoring-prod',
    type: 'Service Account',
    directory: 'Entra ID',
    privilege: 'Service',
    lastActive: '2026-04-12 09:55',
    mfa: 'na',
    status: 'Active',
  },
  {
    id: 'svc-backup-prod',
    identity: 'svc-backup-prod',
    type: 'Service Account',
    directory: 'Entra ID',
    privilege: 'Admin',
    lastActive: '2026-04-12 02:00',
    mfa: 'na',
    status: 'Active',
  },
  {
    id: 'svc-ci-pipeline',
    identity: 'svc-ci-pipeline',
    type: 'Service Account',
    directory: 'Entra ID',
    privilege: 'Privileged',
    lastActive: '2026-04-12 08:30',
    mfa: 'na',
    status: 'Active',
  },
  {
    id: 'svc-old-payroll-integration',
    identity: 'svc-old-payroll-integration',
    type: 'Service Account',
    directory: 'Entra ID',
    privilege: 'Privileged',
    lastActive: '2025-09-14 04:12',
    mfa: 'na',
    status: 'Stale',
    staleDays: 211,
    note: 'Owner unknown',
  },
  // ── Sofia's focus row is spliced in here at index 23 when identity scenario is active ──
  // IAM roles
  {
    id: 'core-banking-txn-role',
    identity: 'core-banking-txn-role',
    type: 'IAM Role',
    directory: 'AWS IAM (Prod)',
    privilege: 'Service',
    lastActive: '2026-04-12 09:58',
    mfa: 'na',
    status: 'Active',
    note: 'Attached to: core-banking-txn-svc',
  },
  {
    id: 'lambda-fraud-detection-role',
    identity: 'lambda-fraud-detection-role',
    type: 'IAM Role',
    directory: 'AWS IAM (Prod)',
    privilege: 'Service',
    lastActive: '2026-04-12 09:55',
    mfa: 'na',
    status: 'Active',
    note: 'Attached to: lambda-fraud-detection',
  },
  {
    id: 'eks-worker-node-role',
    identity: 'eks-worker-node-role',
    type: 'IAM Role',
    directory: 'AWS IAM (Prod)',
    privilege: 'Service',
    lastActive: '2026-04-12 09:58',
    mfa: 'na',
    status: 'Active',
  },
  {
    id: 's3-statements-readonly-role',
    identity: 's3-statements-readonly-role',
    type: 'IAM Role',
    directory: 'AWS IAM (Prod)',
    privilege: 'Service (read-only)',
    lastActive: '2026-04-12 06:00',
    mfa: 'na',
    status: 'Active',
  },
  {
    id: 's3-readonly-analytics',
    identity: 's3-readonly-analytics',
    type: 'IAM Role',
    directory: 'AWS IAM (Prod)',
    privilege: 'Service (read-only)',
    lastActive: '2026-04-12 09:30',
    mfa: 'na',
    status: 'Active',
  },
  {
    id: 'lambda-image-resize',
    identity: 'lambda-image-resize',
    type: 'IAM Role',
    directory: 'AWS IAM (Prod)',
    privilege: 'Service',
    lastActive: '2026-04-12 06:14',
    mfa: 'na',
    status: 'Active',
  },
  {
    id: 'OrganizationAccountAccessRole',
    identity: 'OrganizationAccountAccessRole',
    type: 'IAM Role',
    directory: 'AWS IAM (Prod)',
    privilege: 'Super Admin',
    lastActive: '2026-04-09 22:14',
    mfa: 'na',
    status: 'Active',
  },
  {
    id: 'dev-emergency-break-glass',
    identity: 'dev-emergency-break-glass',
    type: 'IAM Role',
    directory: 'AWS IAM (Dev)',
    privilege: 'Admin',
    lastActive: '2025-12-03 18:30',
    mfa: 'na',
    status: 'Stale',
    staleDays: 130,
  },
  {
    id: 'reporting-readonly-role',
    identity: 'reporting-readonly-role',
    type: 'IAM Role',
    directory: 'AWS IAM (Prod)',
    privilege: 'Service (read-only)',
    lastActive: '2025-10-15 08:00',
    mfa: 'na',
    status: 'Stale',
    staleDays: 181,
  },
  // Service principals (Azure)
  {
    id: 'meridian-data-pipeline-sp',
    identity: 'meridian-data-pipeline-sp',
    type: 'Service Principal',
    directory: 'Azure AD',
    privilege: 'Privileged',
    lastActive: '2026-04-12 04:00',
    mfa: 'na',
    status: 'Active',
  },
  {
    id: 'legacy-reporting-svc',
    identity: 'legacy-reporting-svc',
    type: 'Service Principal',
    directory: 'Azure AD',
    privilege: 'Standard',
    lastActive: '2025-11-22 02:00',
    mfa: 'na',
    status: 'Stale',
    staleDays: 142,
  },
]

// ── Facet sidebar data ───────────────────────────────────────────────────────

const FACETS = [
  {
    label: 'Identity Type',
    items: [
      { name: 'Human Users', count: 3247 },
      { name: 'Service Accounts', count: 612 },
      { name: 'IAM Roles', count: 203 },
      { name: 'External Users', count: 65 },
    ],
  },
  {
    label: 'Directory',
    items: [
      { name: 'Okta (Corporate SSO)', count: 3247 },
      { name: 'Entra ID', count: 1847 },
      { name: 'AWS IAM (Prod)', count: 412 },
      { name: 'AWS IAM (Dev)', count: 89 },
      { name: 'Azure AD (Analytics)', count: 203 },
    ],
  },
  {
    label: 'Privilege Level',
    items: [
      { name: 'Standard User', count: 3612 },
      { name: 'Privileged', count: 412 },
      { name: 'Admin', count: 78 },
      { name: 'Super Admin', count: 12 },
      { name: 'Service', count: 612 },
    ],
  },
  {
    label: 'Status',
    items: [
      { name: 'Active', count: 3847 },
      { name: 'Disabled', count: 147 },
      { name: 'Locked', count: 23 },
      { name: 'Stale > 90 days', count: 110 },
    ],
  },
  {
    label: 'MFA Status',
    items: [
      { name: 'Enabled', count: 3401 },
      { name: 'Not Enabled', count: 412 },
      { name: 'Not Applicable', count: 314 },
    ],
  },
]

// ── Sub-components ───────────────────────────────────────────────────────────

function TypeCell({ type }: { type: IdentityType }) {
  const iconProps = { size: 12, className: 'flex-shrink-0' }
  const configs: Record<IdentityType, { icon: React.ReactNode; color: string }> = {
    'Human User':       { icon: <User {...iconProps} />, color: 'text-slate-300' },
    'External User':    { icon: <User {...iconProps} />, color: 'text-slate-400' },
    'Service Account':  { icon: <Bot {...iconProps} />, color: 'text-cyan-400' },
    'IAM Role':         { icon: <Key {...iconProps} />, color: 'text-amber-400' },
    'Service Principal':{ icon: <Zap {...iconProps} />, color: 'text-violet-400' },
  }
  const { icon, color } = configs[type]
  return (
    <span className={`inline-flex items-center gap-1 text-xs ${color}`}>
      {icon}
      {type}
    </span>
  )
}

function DirectoryPill({ dir }: { dir: Directory }) {
  const styles: Record<Directory, string> = {
    'Okta':            'bg-blue-500/12 text-blue-300 border-blue-500/25',
    'Entra ID':        'bg-sky-500/12 text-sky-300 border-sky-500/25',
    'AWS IAM (Prod)':  'bg-amber-500/15 text-amber-300 border-amber-500/30',
    'AWS IAM (Dev)':   'bg-amber-500/10 text-amber-400/70 border-amber-500/20',
    'Azure AD':        'bg-violet-500/12 text-violet-300 border-violet-500/25',
  }
  return (
    <span className={`inline-flex items-center font-mono px-1.5 py-0.5 rounded text-[10px] leading-none border ${styles[dir]}`}>
      {dir}
    </span>
  )
}

function PrivilegePill({ level, note }: { level: PrivilegeLevel; note?: string }) {
  const styles: Record<PrivilegeLevel, string> = {
    'Super Admin':        'bg-red-500/15 text-red-400 border-red-500/30',
    'Admin':              'bg-orange-500/15 text-orange-400 border-orange-500/30',
    'Privileged':         'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
    'Standard':           'bg-slate-700/60 text-slate-400 border-slate-700',
    'Service':            'bg-cyan-500/12 text-cyan-400 border-cyan-500/25',
    'Service (read-only)':'bg-cyan-500/8 text-cyan-500/80 border-cyan-500/20',
  }
  return (
    <div className="flex items-center gap-1 flex-wrap">
      <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium border ${styles[level]}`}>
        {level}
      </span>
      {note && (
        <span className="text-[10px] text-slate-500">({note})</span>
      )}
    </div>
  )
}

function MfaCell({ mfa }: { mfa: MfaStatus }) {
  if (mfa === 'enabled') {
    return (
      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/15">
        <Check size={11} className="text-emerald-400" />
      </span>
    )
  }
  if (mfa === 'disabled') {
    return (
      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-500/15">
        <X size={11} className="text-red-400" />
      </span>
    )
  }
  return <span className="text-xs text-slate-600 pl-1.5">—</span>
}

function StatusPill({ status, staleDays }: { status: IdentityStatus; staleDays?: number }) {
  if (status === 'Active') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
        Active
      </span>
    )
  }
  if (status === 'Stale') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-500/12 text-orange-400 border border-orange-500/30 whitespace-nowrap">
        Stale {staleDays}d
      </span>
    )
  }
  if (status === 'Locked') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/25">
        Locked
      </span>
    )
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-700/50 text-slate-500 border border-slate-700">
      Disabled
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
              <span className="text-xs text-slate-600 font-mono flex-shrink-0">{item.count.toLocaleString()}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Main view ────────────────────────────────────────────────────────────────

export default function IdentityView({ navigate }: Props) {
  const [query, setQuery] = useState('')

  const scenario = activeScenario()
  const focusUser = scenario.scenarioId === 'identity' ? scenario.userFocus : undefined

  const focusRow: IdentityRow | null = focusUser
    ? {
        id: focusUser.userId,
        identity: focusUser.email,
        type: 'Human User',
        directory: 'Okta',
        privilege: 'Standard',
        privilegeNote: focusUser.title,
        lastActive: '2026-04-15 02:47',
        mfa: focusUser.mfaEnrolled ? 'enabled' : 'disabled',
        status: 'Active',
        note: 'Flagged by IDENTITY-ANOM-001 — login from TOR exit (Lisbon)',
        isFocus: true,
        onClick: { view: 'user-detail', userId: focusUser.userId },
      }
    : null

  const allRows: IdentityRow[] = focusRow
    ? [
        ...IDENTITY_ROWS.slice(0, SOFIA_INSERT_INDEX),
        focusRow,
        ...IDENTITY_ROWS.slice(SOFIA_INSERT_INDEX),
      ]
    : IDENTITY_ROWS

  const filtered = query.trim()
    ? allRows.filter((r) =>
        r.identity.toLowerCase().includes(query.toLowerCase()) ||
        r.type.toLowerCase().includes(query.toLowerCase()) ||
        r.directory.toLowerCase().includes(query.toLowerCase()) ||
        r.privilege.toLowerCase().includes(query.toLowerCase())
      )
    : allRows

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
        <span className="text-xs text-slate-500">Identity Console</span>
      </div>

      {/* ── Sidebar + content ───────────────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0">
        {/* ── Left facet sidebar ──────────────────────────────────────────── */}
        <div className="w-[200px] flex-shrink-0 bg-slate-900/70 border-r border-slate-800 flex flex-col overflow-y-auto">
          <div className="px-3 py-2.5 border-b border-slate-800">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Users size={12} className="text-slate-400" />
              <span className="text-xs font-bold text-slate-300">Identity Filters</span>
            </div>
            <div className="text-xs text-slate-500">4,127 total identities</div>
          </div>
          {FACETS.map((f) => (
            <FacetSection key={f.label} label={f.label} items={f.items} />
          ))}
        </div>

        {/* ── Main content ────────────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-950">
          {/* Page header + search toolbar */}
          <div className="flex-shrink-0 px-5 pt-4 pb-3 border-b border-slate-800 bg-slate-900/30">
            <div className="mb-3">
              <h1 className="text-base font-bold text-slate-100 leading-tight">
                Identity &amp; Access
              </h1>
              <p className="text-xs text-slate-500 mt-0.5 font-mono">
                Meridian Financial · 4,127 identities · 3 directories
              </p>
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
                  placeholder="Search users, service accounts, roles..."
                  className="w-full bg-slate-800 border border-slate-700 rounded pl-7 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600/20"
                />
              </div>
              <div className="flex items-center gap-1.5">
                {['All Types', 'All Directories', 'All Statuses'].map((chip) => (
                  <button
                    key={chip}
                    className="px-2.5 py-1 bg-slate-800 border border-slate-700 hover:border-slate-600 text-xs text-slate-400 hover:text-slate-300 rounded transition-colors whitespace-nowrap"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ── Table area ──────────────────────────────────────────────────── */}
          <div className="flex-1 overflow-y-auto min-h-0">
            {/* Active investigation banner (identity scenario) */}
            {focusUser && (
              <div className="mx-5 mt-3 mb-2 rounded-lg border border-red-500/40 bg-red-500/8 px-4 py-2.5">
                <div className="flex items-center gap-2.5">
                  <AlertTriangle size={13} className="text-red-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0 leading-5">
                    <span className="text-xs font-semibold text-red-400">Active investigation: {focusUser.email}</span>
                    <span className="text-xs text-slate-300"> · OktaBot rule IDENTITY-ANOM-001 fired overnight (login from TOR exit, Lisbon).</span>
                    <span className="text-xs text-slate-500"> Open the user row to review login history and SaaS access.</span>
                  </div>
                </div>
              </div>
            )}

            {/* Result count */}
            <div className="px-5 py-1.5 flex items-center gap-3 border-b border-slate-800/60 bg-slate-900/20">
              <span className="text-xs text-slate-500">
                {filtered.length} identities
                {query && (
                  <span className="text-slate-600"> · filtered by "{query}"</span>
                )}
              </span>
              {filtered.some((r) => r.status === 'Stale') && (
                <span className="flex items-center gap-1 text-xs text-orange-400/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-400 flex-shrink-0" />
                  Stale identities present
                </span>
              )}
            </div>

            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700/60 bg-slate-900/50">
                  <th className={`${S.tableHeader} pl-5`}>Identity</th>
                  <th className={S.tableHeader}>Type</th>
                  <th className={S.tableHeader}>Directory</th>
                  <th className={S.tableHeader}>Privilege</th>
                  <th className={S.tableHeader}>Last Active</th>
                  <th className={`${S.tableHeader} text-center`}>MFA</th>
                  <th className={`${S.tableHeader} pr-5`}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row, i) => {
                  const isStale = row.status === 'Stale'
                  const isFocus = row.isFocus
                  const clickable = Boolean(row.onClick)
                  const borderClass = isFocus
                    ? 'border-l-2 border-l-red-500'
                    : isStale
                    ? 'border-l-2 border-l-orange-500/50'
                    : ''
                  const bgClass = isFocus
                    ? 'bg-red-500/5 hover:bg-red-500/10'
                    : i % 2 === 1
                    ? 'bg-slate-900/20 hover:bg-slate-800/20'
                    : 'hover:bg-slate-800/20'
                  return (
                    <tr
                      key={row.id}
                      onClick={row.onClick ? () => navigate(row.onClick!) : undefined}
                      className={`border-b border-slate-800/50 transition-colors ${borderClass} ${bgClass} ${
                        clickable ? 'cursor-pointer' : ''
                      }`}
                    >
                      {/* Identity */}
                      <td className="py-2 pl-5 pr-3 align-middle">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {isFocus && (
                            <AlertTriangle size={11} className="text-red-400 flex-shrink-0" />
                          )}
                          <span className={`font-mono text-xs ${isFocus ? 'text-red-300 font-semibold' : 'text-cyan-400'}`}>
                            {row.identity}
                          </span>
                          {row.isExternal && (
                            <span className="inline-flex items-center px-1 py-px rounded text-[10px] font-medium bg-slate-700/60 text-slate-400 border border-slate-600 leading-none">
                              external
                            </span>
                          )}
                          {isFocus && (
                            <span className="inline-flex items-center px-1.5 py-px rounded text-[10px] font-semibold bg-red-500/15 text-red-400 border border-red-500/30 leading-none">
                              INVESTIGATE
                            </span>
                          )}
                        </div>
                        {row.note && (
                          <div className={`text-[11px] mt-0.5 font-mono ${isFocus ? 'text-red-400/80' : 'text-slate-600'}`}>
                            {row.note}
                          </div>
                        )}
                      </td>

                      {/* Type */}
                      <td className="py-2 px-3 align-middle">
                        <TypeCell type={row.type} />
                      </td>

                      {/* Directory */}
                      <td className="py-2 px-3 align-middle">
                        <DirectoryPill dir={row.directory} />
                      </td>

                      {/* Privilege */}
                      <td className="py-2 px-3 align-middle">
                        <PrivilegePill level={row.privilege} note={row.privilegeNote} />
                      </td>

                      {/* Last Active */}
                      <td className="py-2 px-3 align-middle">
                        <span className={`font-mono text-xs ${
                          isFocus ? 'text-red-400' : isStale ? 'text-orange-400/80' : 'text-slate-400'
                        }`}>
                          {row.lastActive}
                        </span>
                      </td>

                      {/* MFA */}
                      <td className="py-2 px-3 align-middle text-center">
                        <MfaCell mfa={row.mfa} />
                      </td>

                      {/* Status */}
                      <td className="py-2 px-3 pr-5 align-middle">
                        <StatusPill status={row.status} staleDays={row.staleDays} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
