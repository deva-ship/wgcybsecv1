import { useState } from 'react'
import {
  ArrowLeft,
  ChevronRight,
  Shield,
  Clock,
  AlertTriangle,
  KeyRound,
  Globe,
  X,
  Activity,
  Briefcase,
  Building2,
  Mail,
} from 'lucide-react'
import type { InvestigationStep, ViewState } from '../types'
import { activeScenario } from '../scenarios'
import type { LoginEntry, SaasAppEntry, UserProfile } from '../scenarios/types'
import MonoText from '../components/MonoText'
import { S } from '../styles'

interface Props {
  userId: string
  navigate: (vs: ViewState) => void
  markStep: (step: InvestigationStep) => void
}

const TIER_STYLES: Record<1 | 2 | 3 | 4, string> = {
  1: 'bg-red-500/15 text-red-400 border-red-500/40',
  2: 'bg-orange-500/15 text-orange-400 border-orange-500/40',
  3: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/40',
  4: 'bg-slate-700/50 text-slate-400 border-slate-700',
}

const TIER_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: 'Tier 1: Highly Sensitive',
  2: 'Tier 2: Sensitive',
  3: 'Tier 3: Internal',
  4: 'Tier 4: Low',
}

// Shared row grid: chevron | timestamp | ip | location | device | status
const ROW_GRID =
  'grid grid-cols-[16px_170px_130px_minmax(0,1fr)_190px_80px] gap-x-4 items-center'

// ── Combined profile card (header + details) ────────────────────────────────

function ProfileField({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-1">
        {label}
      </div>
      <div className="text-sm text-slate-200">{children}</div>
    </div>
  )
}

function ProfileCard({ user }: { user: UserProfile }) {
  return (
    <div className={`${S.card} px-5 py-5 h-full flex flex-col`}>
      {/* Header row */}
      <div className="flex items-center gap-5 flex-wrap">
        {/* Avatar */}
        <div className="flex-shrink-0 w-14 h-14 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-700 flex items-center justify-center">
          <span className="text-base font-bold text-slate-200">{user.initials}</span>
        </div>

        {/* Name + meta */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-white leading-tight">
              {user.displayName}
            </h1>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5" />
              {user.status}
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-400 mt-2 flex-wrap">
            <span className="flex items-center gap-1.5">
              <Mail size={12} className="text-slate-500" />
              <MonoText className="text-sm text-slate-300">{user.email}</MonoText>
            </span>
            <span className="text-slate-700">·</span>
            <span className="flex items-center gap-1.5">
              <Briefcase size={12} className="text-slate-500" />
              {user.title}
            </span>
            <span className="text-slate-700">·</span>
            <span className="flex items-center gap-1.5">
              <Building2 size={12} className="text-slate-500" />
              {user.department}
            </span>
          </div>
        </div>

        {/* MFA pill */}
        <div className="flex-shrink-0">
          <span
            title={
              user.mfaEnrolled
                ? 'MFA enrolled'
                : 'Policy exception: MFA enforcement waived for legacy marketing SaaS integrations'
            }
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-semibold border cursor-help whitespace-nowrap ${
              user.mfaEnrolled
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-red-500/10 text-red-400 border-red-500/40'
            }`}
          >
            <Shield size={14} />
            <span>
              <span className="font-normal opacity-80 mr-1.5">MFA</span>
              {user.mfaEnrolled ? 'Enrolled' : 'Not Enrolled'}
            </span>
          </span>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-slate-800 my-6" />

      {/* Profile details — fills remaining vertical space */}
      <div className="flex-1 flex flex-col">
        <div className="text-sm font-semibold text-slate-100 mb-5">Profile</div>
        <div className="grid grid-cols-2 gap-x-8 flex-1 content-around">
          <ProfileField label="Manager">{user.manager}</ProfileField>
          <ProfileField label="Office">
            <span className="inline-flex items-center gap-1.5">
              <Globe size={12} className="text-slate-500" />
              {user.office}
            </span>
          </ProfileField>
          <ProfileField label="Joined">
            <MonoText className="text-sm">{user.joinedDate}</MonoText>
          </ProfileField>
          <ProfileField label="Privilege Level">
            <span className="inline-flex items-center gap-1.5">
              <Shield size={12} className="text-slate-500" />
              {user.privilegeLevel}
            </span>
          </ProfileField>
        </div>
      </div>
    </div>
  )
}

// ── Login row (collapsed) ───────────────────────────────────────────────────

function LoginRowSummary({
  entry,
  flagged = false,
  expanded = false,
  interactive = false,
  onClick,
}: {
  entry: LoginEntry
  flagged?: boolean
  expanded?: boolean
  interactive?: boolean
  onClick?: () => void
}) {
  return (
    <div
      onClick={interactive ? onClick : undefined}
      className={`${ROW_GRID} px-4 py-2.5 transition-colors ${
        flagged
          ? 'bg-red-500/8 hover:bg-red-500/12 border-l-[3px] border-l-red-500 pl-[13px]'
          : 'hover:bg-slate-800/30'
      } ${interactive ? 'cursor-pointer' : ''}`}
    >
      {/* chevron */}
      <ChevronRight
        size={13}
        className={`transition-transform ${
          flagged ? 'text-red-400' : 'text-slate-600'
        } ${expanded ? 'rotate-90' : ''}`}
      />

      {/* timestamp */}
      <div className="flex items-center gap-1.5 min-w-0">
        {flagged && (
          <AlertTriangle size={11} className="text-red-400 flex-shrink-0" />
        )}
        <MonoText
          className={`text-xs truncate ${flagged ? 'text-red-300' : 'text-slate-300'}`}
        >
          {entry.timestamp}
        </MonoText>
      </div>

      {/* IP */}
      <MonoText
        className={`text-xs truncate ${flagged ? 'text-red-300' : 'text-slate-400'}`}
      >
        {entry.ipAddress}
      </MonoText>

      {/* Location */}
      <span
        className={`text-xs truncate ${flagged ? 'text-red-300 font-medium' : 'text-slate-400'}`}
        title={entry.location}
      >
        {entry.location}
      </span>

      {/* Device */}
      <span className="text-xs text-slate-500 truncate" title={entry.userAgent}>
        {entry.userAgent}
      </span>

      {/* Status */}
      <span className="justify-self-end inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
        Success
      </span>
    </div>
  )
}

// ── Anomalous session detail drawer ─────────────────────────────────────────

function OriginItem({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="min-h-[46px]">
      <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-1">
        {label}
      </div>
      <div className="flex items-center gap-1.5 flex-wrap">{children}</div>
    </div>
  )
}

function AnomalousDetail({ user, flagged }: { user: UserProfile; flagged: LoginEntry }) {
  const session = user.anomalousSession

  const subheader = session
    ? `${session.startTimestamp} → ${session.endTimestamp} · ${session.durationMinutes} minutes · ${session.date}`
    : flagged.timestamp

  return (
    <div className="bg-red-500/5 border-t border-red-500/25 border-l-[3px] border-l-red-500 pl-[13px]">
      {/* Session header band */}
      <div className="px-5 py-4 border-b border-red-500/20">
        <MonoText className="text-sm text-red-200 font-semibold">{subheader}</MonoText>
      </div>

      {/* ORIGIN */}
      <div className="px-5 py-5">
        <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-4">
          Origin
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
          <OriginItem label="IP">
            <MonoText className="text-sm text-red-200">{flagged.ipAddress}</MonoText>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-red-500/20 text-red-300 border border-red-500/30">
              tor-exit-node
            </span>
          </OriginItem>
          <OriginItem label="Location">
            <span className="text-sm text-red-200 font-medium">{flagged.location}</span>
          </OriginItem>
          <OriginItem label="Device">
            <span className="text-sm text-slate-200">{flagged.userAgent}</span>
          </OriginItem>
          <OriginItem label="MFA Challenge">
            <X size={12} className="text-red-400" />
            <span className="text-sm font-medium text-red-400">Not challenged</span>
            <span className="text-[11px] text-slate-500">(user not enrolled)</span>
          </OriginItem>
          <OriginItem label="Login Result">
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
              Success
            </span>
          </OriginItem>
        </div>

        <div className="mt-6 space-y-5">
          {flagged.flagReason && (
            <div>
              <div className="text-[10px] uppercase tracking-wider text-red-400 font-semibold mb-2">
                Flag Reason
              </div>
              <div className="text-sm text-slate-100">{flagged.flagReason}</div>
            </div>
          )}

          {flagged.threatTags && flagged.threatTags.length > 0 && (
            <div>
              <div className="text-[10px] uppercase tracking-wider text-red-400 font-semibold mb-2">
                Threat Intel Tags
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {flagged.threatTags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-red-500/15 text-red-300 border border-red-500/30"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {flagged.note && (
            <div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-2">
                Context
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{flagged.note}</p>
            </div>
          )}
        </div>
      </div>

    </div>
  )
}

// ── Login Activity tab ──────────────────────────────────────────────────────

function LoginActivityTab({
  user,
  markStep,
}: {
  user: UserProfile
  markStep: (step: InvestigationStep) => void
}) {
  const [anomalousOpen, setAnomalousOpen] = useState(false)

  const flagged = user.loginHistory.find((l) => l.isFlagged)
  const preFlagged: LoginEntry[] = []
  const postFlagged: LoginEntry[] = []
  let seenFlag = false
  for (const login of user.loginHistory) {
    if (login.isFlagged) {
      seenFlag = true
      continue
    }
    if (!seenFlag) preFlagged.push(login)
    else postFlagged.push(login)
  }

  return (
    <div className="space-y-3">
      {/* Unified timeline */}
      <div className={`${S.card} overflow-hidden divide-y divide-slate-800/60`}>
        {/* Column header */}
        <div className={`${ROW_GRID} px-4 py-2 bg-slate-900/70`}>
          <span />
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Timestamp</span>
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">IP</span>
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Location</span>
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Device</span>
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold justify-self-end">Status</span>
        </div>

        {/* Pre-flagged rows (most recent) */}
        {preFlagged.map((entry) => (
          <LoginRowSummary key={entry.id} entry={entry} />
        ))}

        {/* Anomalous collapsible block */}
        {flagged && (
          <div>
            <LoginRowSummary
              entry={flagged}
              flagged
              expanded={anomalousOpen}
              interactive
              onClick={() =>
                setAnomalousOpen((v) => {
                  if (!v) markStep('sofia-session')
                  return !v
                })
              }
            />
            {anomalousOpen && <AnomalousDetail user={user} flagged={flagged} />}
          </div>
        )}

        {/* Post-flagged rows */}
        {postFlagged.map((entry) => (
          <LoginRowSummary key={entry.id} entry={entry} />
        ))}
      </div>
    </div>
  )
}

// ── App Access card (full grid) ─────────────────────────────────────────────

function AppAccessCard({ app }: { app: SaasAppEntry }) {
  const flagged = app.accessedDuringSession
  return (
    <div
      className={`relative border rounded-lg p-3 ${
        flagged
          ? 'bg-red-500/5 border-red-500/40'
          : 'bg-slate-900/60 border-slate-800'
      }`}
    >
      {flagged && (
        <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-red-500 ring-2 ring-red-500/20" />
      )}
      <div className="min-w-0 pr-5">
        <div className={`text-sm font-semibold truncate ${flagged ? 'text-red-200' : 'text-slate-200'}`}>
          {app.name}
        </div>
        <div className="text-[11px] text-slate-500 mt-px truncate">{app.category}</div>
      </div>
      <div className="flex items-center gap-1.5 flex-wrap mt-2">
        <span
          className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border ${
            TIER_STYLES[app.sensitivityTier]
          }`}
        >
          {TIER_LABELS[app.sensitivityTier]}
        </span>
      </div>
      <div className="text-[11px] text-slate-500 mt-2">
        Last accessed <MonoText className="text-[11px]" dim>{app.lastAccessed}</MonoText>
      </div>
    </div>
  )
}

function AppAccessTab({ user }: { user: UserProfile }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {user.saasApps.map((app) => (
          <AppAccessCard key={app.id} app={app} />
        ))}
      </div>
    </div>
  )
}

// ── Sidebar blocks ──────────────────────────────────────────────────────────

function SidebarField({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-0.5">
        {icon}
        <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
          {label}
        </span>
      </div>
      <div className="pl-[18px]">{children}</div>
    </div>
  )
}

// ── Main component ──────────────────────────────────────────────────────────

type TabId = 'login' | 'apps'

export default function UserDetail({ userId, navigate, markStep }: Props) {
  const scenario = activeScenario()
  const user = scenario.userFocus && scenario.userFocus.userId === userId ? scenario.userFocus : null
  const [tab, setTab] = useState<TabId>('login')

  if (!user) {
    return (
      <div className="p-8 text-center">
        <span className="text-slate-400">User not found: </span>
        <MonoText>{userId}</MonoText>
      </div>
    )
  }

  const flaggedLoginCount = user.loginHistory.filter((l) => l.isFlagged).length
  const flaggedSaasCount = user.saasApps.filter((a) => a.accessedDuringSession).length

  return (
    <div className="flex flex-col h-[calc(100vh-56px)]">
      {/* Nav bar */}
      <div className="flex-shrink-0 flex items-center gap-2 px-4 py-2 border-b border-slate-800/60 bg-slate-900/20">
        <button
          onClick={() => navigate({ view: 'identity' })}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
        >
          <ArrowLeft size={12} />
          Identity Console
        </button>
        <ChevronRight size={11} className="text-slate-700" />
        <span className="text-xs text-slate-500">User Detail</span>
        <ChevronRight size={11} className="text-slate-700" />
        <MonoText className="text-xs text-slate-500">{user.email}</MonoText>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-[1400px] mx-auto px-6 py-5 pb-12">
          <div className="grid grid-cols-3 gap-5">
            {/* ── Row 1: profile (left, col-span-2) + activity summary (right, matched height) ── */}
            <div className="col-span-2 min-w-0">
              <ProfileCard user={user} />
            </div>

            <div className="col-span-1">
              <div className={`${S.card} px-5 py-5 h-full flex flex-col`}>
                <div className="flex items-center gap-2 mb-4">
                  <Activity size={13} className="text-slate-400" />
                  <span className="text-sm font-semibold text-slate-200">Activity Summary</span>
                </div>

                {/* Big stats */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-slate-950/40 border border-slate-800 rounded-md px-3 py-2">
                    <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                      Logins · 30d
                    </div>
                    <div className="text-lg font-bold text-slate-100 leading-tight mt-0.5">
                      {user.activitySummary.totalLogins30d}
                    </div>
                  </div>
                  <div className="bg-red-500/5 border border-red-500/30 rounded-md px-3 py-2">
                    <div className="text-[10px] uppercase tracking-wider text-red-400 font-semibold">
                      Anomalies · 30d
                    </div>
                    <div className="text-lg font-bold text-red-400 leading-tight mt-0.5">
                      {user.activitySummary.anomalyCount}
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-auto border-t border-slate-800 space-y-3">
                  <SidebarField
                    icon={<Globe size={11} className="text-slate-500" />}
                    label="Typical pattern"
                  >
                    <span className="text-xs text-slate-300 leading-snug">
                      {user.activitySummary.typicalPattern}
                    </span>
                  </SidebarField>
                  <SidebarField
                    icon={<KeyRound size={11} className="text-slate-500" />}
                    label="Apps in anomalous session"
                  >
                    <div className="text-sm text-slate-200">
                      <span className="font-semibold text-red-300">{flaggedSaasCount}</span>
                      <span className="text-xs text-slate-500"> of {user.saasApps.length} provisioned</span>
                    </div>
                  </SidebarField>
                  <SidebarField
                    icon={<Clock size={11} className="text-slate-500" />}
                    label="Last password change"
                  >
                    <span className="text-sm text-slate-200">{user.activitySummary.lastPasswordChange}</span>
                  </SidebarField>
                </div>
              </div>
            </div>

            {/* ── Row 2: tabs + content (left), risk callout (right) ── */}
            <div className="col-span-2 space-y-4 min-w-0">
              {/* Tabs */}
              <div className="border-b border-slate-800 flex items-center gap-1">
                <TabButton
                  active={tab === 'login'}
                  onClick={() => setTab('login')}
                  label="Login Activity"
                  badge={
                    flaggedLoginCount > 0 ? (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-red-500/15 text-red-400 border border-red-500/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        {flaggedLoginCount} flagged
                      </span>
                    ) : null
                  }
                />
                <TabButton
                  active={tab === 'apps'}
                  onClick={() => setTab('apps')}
                  label="App Access"
                  badge={
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-400 border border-slate-700">
                      {user.saasApps.length} apps
                    </span>
                  }
                />
              </div>

              {tab === 'login' ? (
                <LoginActivityTab user={user} markStep={markStep} />
              ) : (
                <AppAccessTab user={user} />
              )}
            </div>

            <div className="col-span-1">
              <div className="bg-yellow-500/5 border border-yellow-500/25 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle size={12} className="text-yellow-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-400 leading-relaxed">
                    A single anomalous login is a trigger, not a conclusion. Correlate the session against
                    downstream SaaS activity (Okta app hops, mail settings, data exports) before closing
                    as benign.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function TabButton({
  active,
  onClick,
  label,
  badge,
}: {
  active: boolean
  onClick: () => void
  label: string
  badge: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2 -mb-px border-b-2 transition-colors ${
        active
          ? 'border-cyan-500 text-cyan-300'
          : 'border-transparent text-slate-500 hover:text-slate-300'
      }`}
    >
      <span className="text-sm font-semibold">{label}</span>
      {badge}
    </button>
  )
}
