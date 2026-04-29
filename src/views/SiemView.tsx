import { Fragment, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowDown,
  ArrowUp,
  ChevronRight,
  ChevronDown,
  Terminal,
  AlertTriangle,
  Search,
  Bookmark,
  ShieldAlert,
  X,
} from 'lucide-react'
import type { InvestigationStep, ViewState } from '../types'
import { S } from '../styles'
import { activeScenario } from '../scenarios'
import type {
  SiemEventRow,
  SiemQueryToken,
  SiemColumn,
  SiemEventDetail,
  SiemHistogramBar,
  SiemSessionWindow,
} from '../scenarios/types'

interface Props {
  navigate: (vs: ViewState) => void
  markStep: (step: InvestigationStep) => void
}

type ActiveFilter =
  | { kind: 'none' }
  | { kind: 'saved'; label: string }
  | { kind: 'rule'; id: string }

const TOKEN_COLOR: Record<SiemQueryToken['color'], string> = {
  cyan: 'text-cyan-400',
  pink: 'text-pink-400',
  slate: 'text-slate-300',
  orange: 'text-orange-300',
  emerald: 'text-emerald-300',
}

const HISTOGRAM_HOURS = [
  '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18',
  '19', '20', '21', '22', '23', '00', '01', '02', '03', '04', '05', '06',
]

const SAVED_SEARCH_PREDICATES: Record<string, (e: SiemEventRow) => boolean> = {
  'Sofia Carvalho Session': () => true,
  'Anomalous Logins': (e) => e.fields.eventType === 'user.session.start',
  'Mail Forwarding Rules': (e) => {
    const t = e.fields.eventType ?? ''
    return t.startsWith('mail.') || t.startsWith('settings.gmail.')
  },
  'Bulk Data Exports': (e) =>
    (e.fields.eventType ?? '').startsWith('data.export.') ||
    e.fields.eventType === 'file.download',
}

function cellValue(event: SiemEventRow, col: SiemColumn): string {
  if (col.key === 'timestamp') return event.timestamp
  if (col.key === 'rule') return event.ruleMatched ?? ''
  if (col.key === 'action') return event.action
  return event.fields[col.key] ?? ''
}

function inSessionWindow(ts: string, start: string, end: string): boolean {
  return ts >= start && ts <= end
}

function tokenizeQueryFragment(fragment: string): SiemQueryToken[] {
  const trimmed = fragment.trim()
  const tokens: SiemQueryToken[] = [
    { color: 'slate', text: ' | ' },
    { color: 'cyan', text: 'search' },
    { color: 'slate', text: ' ' },
  ]
  const body = trimmed.replace(/^\|\s*search\s+/, '')
  const clauses = body.split(/\s+OR\s+/)
  clauses.forEach((clause, i) => {
    if (i > 0) {
      tokens.push({ color: 'slate', text: ' ' })
      tokens.push({ color: 'cyan', text: 'OR' })
      tokens.push({ color: 'slate', text: ' ' })
    }
    const colonIdx = clause.indexOf(':')
    if (colonIdx === -1) {
      tokens.push({ color: 'orange', text: clause })
    } else {
      const key = clause.slice(0, colonIdx)
      const value = clause.slice(colonIdx + 1)
      tokens.push({ color: 'cyan', text: key })
      tokens.push({ color: 'slate', text: ':' })
      tokens.push({ color: 'orange', text: value })
    }
  })
  return tokens
}

function buildHistogramBars(
  events: SiemEventRow[],
  sessionWindow?: SiemSessionWindow,
): SiemHistogramBar[] {
  const counts: Record<string, number> = {}
  HISTOGRAM_HOURS.forEach((h) => (counts[h] = 0))
  for (const e of events) {
    const hour = e.timestamp.slice(11, 13)
    if (hour in counts) counts[hour]++
  }
  const attackHours = new Set<string>()
  if (sessionWindow) {
    attackHours.add(sessionWindow.start.slice(11, 13))
    attackHours.add(sessionWindow.end.slice(11, 13))
  }
  return HISTOGRAM_HOURS.map((h) => ({
    label: h,
    events: counts[h],
    isAttack: attackHours.has(h),
  }))
}

export default function SiemView({ navigate, markStep }: Props) {
  const scenario = activeScenario()
  const siem = scenario.siem
  const isIdentity = siem.layout === 'identity-log'
  const sessionWindow = siem.sessionWindow

  const [activeFilter, setActiveFilter] = useState<ActiveFilter>({ kind: 'none' })
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>(
    isIdentity ? 'asc' : 'desc',
  )
  const [bannerExpanded, setBannerExpanded] = useState(false)
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())
  // Log4Shell-only alert filter (no reactive filtering there yet)
  const [legacyFilter, setLegacyFilter] = useState<'all' | 'alerts'>(
    isIdentity ? 'all' : 'alerts',
  )

  const toggleExpand = (id: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  // Resolve the predicate for the current filter.
  const filterPredicate = useMemo<(e: SiemEventRow) => boolean>(() => {
    if (activeFilter.kind === 'none') return () => true
    if (activeFilter.kind === 'rule') {
      const ruleId = activeFilter.id
      return (e) => e.ruleMatched === ruleId
    }
    const pred = SAVED_SEARCH_PREDICATES[activeFilter.label]
    return pred ?? (() => true)
  }, [activeFilter])

  // Events filtered by the active filter (pre-sort).
  const filteredEvents = useMemo(() => {
    let base = siem.events
    if (activeFilter.kind === 'none') {
      base = isIdentity
        ? base
        : legacyFilter === 'alerts'
        ? base.filter((e) => e.ruleMatched !== null)
        : base
    } else {
      base = base.filter(filterPredicate)
    }
    return base
  }, [siem.events, activeFilter, filterPredicate, isIdentity, legacyFilter])

  // Sorted events for display.
  const displayedLogs = useMemo(() => {
    const copy = [...filteredEvents]
    copy.sort((a, b) =>
      sortDirection === 'asc'
        ? a.timestamp.localeCompare(b.timestamp)
        : b.timestamp.localeCompare(a.timestamp),
    )
    return copy
  }, [filteredEvents, sortDirection])

  // Session-window markers — first and last in-window events.
  const sessionMarkers = useMemo(() => {
    if (!sessionWindow || activeFilter.kind !== 'none') {
      return { firstId: null as string | null, lastId: null as string | null }
    }
    const inWindow = displayedLogs.filter((e) =>
      inSessionWindow(e.timestamp, sessionWindow.start, sessionWindow.end),
    )
    if (inWindow.length === 0) return { firstId: null, lastId: null }
    const firstId = inWindow.reduce((m, e) => (e.timestamp < m.timestamp ? e : m), inWindow[0]).id
    const lastId = inWindow.reduce((m, e) => (e.timestamp > m.timestamp ? e : m), inWindow[0]).id
    return { firstId, lastId }
  }, [displayedLogs, sessionWindow, activeFilter])

  // Build query tokens: base + filter fragment.
  const queryTokens = useMemo<SiemQueryToken[]>(() => {
    const base = [...siem.queryBarTokens]
    if (activeFilter.kind === 'none') return base
    let fragment: string | null = null
    if (activeFilter.kind === 'saved') {
      const entry = siem.savedSearches.find((s) => s.label === activeFilter.label)
      fragment = entry?.queryFragment ?? null
    } else if (activeFilter.kind === 'rule') {
      fragment = `| search rule:"${activeFilter.id}"`
    }
    if (!fragment) return base
    return [...base, ...tokenizeQueryFragment(fragment)]
  }, [siem.queryBarTokens, siem.savedSearches, activeFilter])

  // Label used for filter banner and histogram title.
  const filterLabel = useMemo(() => {
    if (activeFilter.kind === 'saved') return activeFilter.label
    if (activeFilter.kind === 'rule') return activeFilter.id
    return ''
  }, [activeFilter])

  // Histogram bars: reactive to filter for identity, static for log4shell.
  const histogramBars = useMemo(() => {
    if (!isIdentity) return siem.histogramBars
    return buildHistogramBars(filteredEvents, sessionWindow)
  }, [isIdentity, siem.histogramBars, filteredEvents, sessionWindow])

  const histogramLabel = useMemo(() => {
    if (!isIdentity || activeFilter.kind === 'none') return siem.histogramLabel
    return `Event count: ${filterLabel}, last 24h`
  }, [isIdentity, siem.histogramLabel, activeFilter, filterLabel])

  const maxEvents = Math.max(1, ...histogramBars.map((h) => h.events))
  const colCount = siem.columns.length
  const showFilterBanner = activeFilter.kind !== 'none'

  const selectSavedSearch = (label: string) => {
    if (label === 'Sofia Carvalho Session') {
      setActiveFilter({ kind: 'none' })
    } else {
      setActiveFilter({ kind: 'saved', label })
      if (label === 'Mail Forwarding Rules') markStep('mail-forwarding')
      else if (label === 'Bulk Data Exports') markStep('bulk-export')
    }
  }

  const selectRule = (ruleId: string) => {
    if (activeFilter.kind === 'rule' && activeFilter.id === ruleId) {
      setActiveFilter({ kind: 'none' })
    } else {
      setActiveFilter({ kind: 'rule', id: ruleId })
      if (ruleId === 'EMAIL-RULE-001') markStep('mail-forwarding')
      else if (ruleId === 'EXPORT-VOL-001') markStep('bulk-export')
    }
  }

  const isSavedSearchActive = (label: string) => {
    if (label === 'Sofia Carvalho Session') return activeFilter.kind === 'none'
    return activeFilter.kind === 'saved' && activeFilter.label === label
  }

  const isRuleActive = (id: string) =>
    activeFilter.kind === 'rule' && activeFilter.id === id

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
        <span className="text-xs text-slate-500">SIEM / Log Search</span>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Left sidebar */}
        <div className="w-[188px] flex-shrink-0 bg-slate-900/70 border-r border-slate-800 flex flex-col overflow-y-auto">
          <div className="px-3 py-3 border-b border-slate-800">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Terminal size={12} className="text-slate-400" />
              <span className="text-xs font-bold text-slate-300">{siem.sidebarTitle}</span>
            </div>
            <div className="text-xs text-slate-500 font-mono truncate">{siem.sidebarSubtitle}</div>
          </div>

          {/* Saved searches — clickable */}
          <div className="px-2 pt-3.5 pb-2.5">
            <div className="flex items-center gap-1 px-1 mb-2">
              <Bookmark size={10} className="text-slate-500" />
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Saved Searches
              </span>
            </div>
            {siem.savedSearches.map((s) => {
              const active = isSavedSearchActive(s.label)
              const isClickable = isIdentity && s.label in SAVED_SEARCH_PREDICATES
              return (
                <button
                  key={s.label}
                  disabled={!isClickable}
                  onClick={() => isClickable && selectSavedSearch(s.label)}
                  className={`w-full flex items-center gap-1.5 px-1.5 py-1 rounded text-xs transition-colors border ${
                    active
                      ? 'bg-red-500/15 border-red-500/40 text-red-300'
                      : isClickable
                      ? 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'
                      : 'border-transparent text-slate-500 cursor-default'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${active ? 'bg-red-400' : 'bg-slate-600'}`}
                  />
                  <span className="truncate text-left">{s.label}</span>
                </button>
              )
            })}
          </div>

          <div className={S.divider} />

          {/* Detection rules — clickable to filter the table */}
          <div className="px-2 pt-3.5 pb-3">
            <div className="flex items-center gap-1 px-1 mb-2">
              <ShieldAlert size={10} className="text-slate-500" />
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Detection Rules
              </span>
            </div>
            {siem.detectionRules.map((r) => {
              const isFiring = r.status === 'firing'
              const isActive = isRuleActive(r.id)
              const isClickable = isFiring
              return (
                <button
                  key={r.id}
                  disabled={!isClickable}
                  onClick={() => isClickable && selectRule(r.id)}
                  className={`w-full text-left px-1.5 py-1.5 mb-0.5 rounded transition-colors ${
                    isActive
                      ? 'bg-red-500/15 border border-red-500/40'
                      : isClickable
                      ? 'border border-transparent hover:bg-slate-800/60'
                      : 'border border-transparent cursor-default'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span
                      className={`font-mono text-xs truncate ${
                        isActive ? 'text-red-300' : 'text-slate-300'
                      }`}
                    >
                      {r.id}
                    </span>
                    {isFiring ? (
                      <span className="flex-shrink-0 text-xs bg-red-500/20 text-red-400 border border-red-500/30 rounded px-1 py-px font-bold leading-none">
                        {r.matches}
                      </span>
                    ) : (
                      <span className="flex-shrink-0 text-xs text-slate-600">—</span>
                    )}
                  </div>
                  <div className="text-xs text-slate-600 leading-snug">{r.desc}</div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-950">
          {/* Search bar — reactive */}
          <div className="flex-shrink-0 px-4 py-2.5 border-b border-slate-800 bg-slate-900/40">
            <div className="flex items-center gap-2">
              <Search size={14} className="text-slate-500 flex-shrink-0" />
              <div className="flex-1 font-mono text-xs bg-slate-800 border border-slate-700 rounded px-3 py-1.5 overflow-hidden whitespace-nowrap">
                {queryTokens.map((tok, i) => (
                  <span key={i} className={TOKEN_COLOR[tok.color]}>
                    {tok.text}
                  </span>
                ))}
                <span className="inline-block w-0.5 h-3 bg-slate-400 ml-px align-middle animate-pulse" />
              </div>
              <button className="flex-shrink-0 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold rounded transition-colors">
                Search
              </button>
            </div>
          </div>

          {/* Alert banner — optional; present for Log4Shell, hidden for identity */}
          {siem.alertBanner && (() => {
            const banner = siem.alertBanner
            return (
              <div className="flex-shrink-0 mx-4 mt-3 rounded-lg border border-red-500/40 bg-red-500/6 px-4 py-2.5">
                <div className="flex items-center gap-3">
                  <AlertTriangle size={14} className="text-red-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-sm font-bold text-red-400">
                        {banner.ruleId}
                      </span>
                      <span className="text-xs text-red-300 bg-red-500/15 border border-red-500/30 rounded px-1.5 py-0.5 font-bold animate-pulse">
                        ACTIVE
                      </span>
                      <span className="text-xs text-slate-300">{banner.summary}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{banner.detail}</div>
                    {bannerExpanded && banner.extendedDetail && (
                      <div className="text-xs text-slate-400 mt-1 pt-1 border-t border-red-500/15 leading-relaxed">
                        {banner.extendedDetail}
                      </div>
                    )}
                  </div>
                  <div className="flex-shrink-0 flex items-center gap-3">
                    {banner.extendedDetail && (
                      <button
                        onClick={() => setBannerExpanded((v) => !v)}
                        className="text-xs text-slate-400 hover:text-slate-200 transition-colors whitespace-nowrap flex items-center gap-0.5"
                      >
                        {bannerExpanded ? 'Hide full session details' : 'View full session details'}
                        <ChevronDown
                          size={11}
                          className={`${bannerExpanded ? 'rotate-180' : ''} transition-transform`}
                        />
                      </button>
                    )}
                    <button
                      onClick={() => navigate(banner.linkTarget)}
                      className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors whitespace-nowrap"
                    >
                      {banner.linkLabel} →
                    </button>
                  </div>
                </div>
              </div>
            )
          })()}

          {/* Time histogram — reactive */}
          <div className="flex-shrink-0 px-4 pt-3 pb-1">
            <div className="flex items-center justify-between mb-1.5">
              <span className={S.label}>{histogramLabel}</span>
              <div className="flex items-center gap-3 text-xs text-slate-600">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-sm bg-slate-600 inline-block" />
                  Normal traffic
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-sm bg-red-500 inline-block" />
                  Attack window
                </span>
              </div>
            </div>
            <div className="flex gap-px h-16 bg-slate-900/50 rounded px-1 pt-1 border border-slate-800">
              {histogramBars.map((h) => (
                <div
                  key={h.label}
                  className="flex-1 min-w-0 flex flex-col justify-end"
                  title={`${h.label}:00, ${h.events.toLocaleString()} events${h.isAttack ? ' (attack window)' : ''}`}
                >
                  <div
                    className={`rounded-t-sm transition-all ${
                      h.isAttack ? 'bg-red-500' : 'bg-slate-600'
                    }`}
                    style={{
                      height: h.events === 0 ? '0%' : `${Math.max(6, (h.events / maxEvents) * 100)}%`,
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="flex mt-0.5 px-1">
              {histogramBars.map((h, i) => (
                <div key={h.label} className="flex-1 min-w-0">
                  {i % 4 === 0 && (
                    <span className="text-xs text-slate-500 font-mono">{h.label}</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Event table */}
          <div className="flex-1 overflow-y-auto px-4 pb-4 min-h-0">
            {/* Table controls */}
            <div className="flex items-center justify-between mb-2 pt-2 gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">
                  {displayedLogs.length} events
                  {!isIdentity && !showFilterBanner && legacyFilter === 'alerts' && (
                    <span className="text-slate-600"> · filtered to alerts</span>
                  )}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                {/* Sort toggle */}
                <button
                  onClick={() => setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'))}
                  className="flex items-center gap-1 px-2 py-0.5 rounded border border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-600 hover:text-slate-100 transition-colors"
                  title="Toggle timestamp sort"
                >
                  {sortDirection === 'asc' ? (
                    <ArrowDown size={11} className="text-slate-400" />
                  ) : (
                    <ArrowUp size={11} className="text-slate-400" />
                  )}
                  <span className="font-medium">
                    {sortDirection === 'asc' ? 'Oldest first' : 'Newest first'}
                  </span>
                </button>

                {/* Log4Shell-only: Alerts / All legacy toggle (identity uses saved-search + rule filters instead) */}
                {!isIdentity && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setLegacyFilter('alerts')}
                      className={`px-2 py-0.5 rounded transition-colors ${
                        legacyFilter === 'alerts'
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      Alerts only
                    </button>
                    <button
                      onClick={() => setLegacyFilter('all')}
                      className={`px-2 py-0.5 rounded transition-colors ${
                        legacyFilter === 'all'
                          ? 'bg-slate-700 text-slate-200 border border-slate-600'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      All events
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Filter banner — shown when any non-default filter is active */}
            {showFilterBanner && (
              <div className="mb-2 flex items-center gap-3 px-3 py-1.5 rounded border border-red-500/40 bg-red-500/6 text-xs">
                <span className="text-slate-400">Filtered:</span>
                <span
                  className={
                    activeFilter.kind === 'rule'
                      ? 'font-mono font-bold text-red-400'
                      : 'font-semibold text-red-300'
                  }
                >
                  {filterLabel}
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-slate-300">{displayedLogs.length} events</span>
                <span className="text-slate-600">·</span>
                <button
                  onClick={() => setActiveFilter({ kind: 'none' })}
                  className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  <X size={11} />
                  Clear filter
                </button>
              </div>
            )}

            <table className="w-full text-left border-collapse table-fixed">
              <thead>
                <tr className="border-b border-slate-700/60">
                  {siem.columns.map((col) => (
                    <th
                      key={col.key}
                      style={col.width ? { width: col.width } : undefined}
                      className="pb-1.5 pr-3 text-xs font-medium text-slate-400 uppercase tracking-wider whitespace-nowrap"
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {displayedLogs.map((event) => {
                  const isAlert = event.ruleMatched !== null
                  const inWindow = !!(
                    sessionWindow &&
                    inSessionWindow(event.timestamp, sessionWindow.start, sessionWindow.end)
                  )
                  const isExpandable = !!event.detail
                  const isExpanded = expandedRows.has(event.id)

                  const isFirstSession = sessionMarkers.firstId === event.id
                  const isLastSession = sessionMarkers.lastId === event.id

                  // Session markers flip based on sort direction so the label
                  // always appears above the chronologically appropriate anchor.
                  const markerAbove = sessionWindow && activeFilter.kind === 'none'
                    ? sortDirection === 'asc'
                      ? isFirstSession ? 'start' : null
                      : isLastSession ? 'end' : null
                    : null
                  const markerBelow = sessionWindow && activeFilter.kind === 'none'
                    ? sortDirection === 'asc'
                      ? isLastSession ? 'end' : null
                      : isFirstSession ? 'start' : null
                    : null

                  return (
                    <Fragment key={event.id}>
                      {markerAbove && (
                        <SessionMarker
                          type={markerAbove}
                          colCount={colCount}
                          window={sessionWindow!}
                        />
                      )}
                      <tr
                        onClick={isExpandable ? () => toggleExpand(event.id) : undefined}
                        className={`border-b border-slate-800/60 transition-colors group ${
                          isExpandable ? 'cursor-pointer' : ''
                        } ${
                          inWindow
                            ? 'bg-red-500/[0.06] border-l-2 border-l-red-500/70 hover:bg-red-500/10'
                            : isAlert
                            ? 'border-l-2 border-l-red-500/70 bg-red-500/4 hover:bg-slate-800/30'
                            : 'hover:bg-slate-800/30'
                        }`}
                      >
                        {siem.columns.map((col, colIdx) => {
                          const value = cellValue(event, col)
                          return (
                            <td
                              key={col.key}
                              style={col.width ? { width: col.width } : undefined}
                              className="py-1.5 pr-3 align-top"
                            >
                              {colIdx === 0 && isExpandable ? (
                                <div className="flex items-center gap-1.5">
                                  {isExpanded ? (
                                    <ChevronDown size={12} className="text-slate-500 flex-shrink-0" />
                                  ) : (
                                    <ChevronRight size={12} className="text-slate-500 flex-shrink-0" />
                                  )}
                                  {renderCell(col, value, event, isAlert)}
                                </div>
                              ) : colIdx === 0 ? (
                                <div className="flex items-center gap-1.5">
                                  <span className="w-3 flex-shrink-0" />
                                  {renderCell(col, value, event, isAlert)}
                                </div>
                              ) : (
                                renderCell(col, value, event, isAlert)
                              )}
                            </td>
                          )
                        })}
                      </tr>
                      {isExpandable && isExpanded && event.detail && (
                        <tr className="border-b border-slate-800/60">
                          <td
                            colSpan={colCount}
                            className={`px-6 py-3 bg-slate-950 border-l-2 ${
                              inWindow ? 'border-l-red-500/70' : 'border-l-slate-700'
                            }`}
                          >
                            <EventDetailPanel detail={event.detail} />
                          </td>
                        </tr>
                      )}
                      {markerBelow && (
                        <SessionMarker
                          type={markerBelow}
                          colCount={colCount}
                          window={sessionWindow!}
                        />
                      )}
                    </Fragment>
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

function SessionMarker({
  type,
  colCount,
  window,
}: {
  type: 'start' | 'end'
  colCount: number
  window: SiemSessionWindow
}) {
  const startTime = window.start.split(' ')[1]
  const endTime = window.end.split(' ')[1]
  const label =
    type === 'start'
      ? `SESSION ${startTime} UTC · started`
      : `SESSION ${endTime} UTC · ended (${window.durationMinutes} min duration)`
  return (
    <tr>
      <td colSpan={colCount} className="relative py-3">
        <div className="absolute inset-x-0 top-1/2 -translate-y-px border-t border-dashed border-red-500/30 pointer-events-none" />
        <div className="relative flex justify-center">
          <span className="bg-slate-950 px-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.15em] text-red-300/80">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500/80 flex-shrink-0" />
            {label}
          </span>
        </div>
      </td>
    </tr>
  )
}

function EventDetailPanel({ detail }: { detail: SiemEventDetail }) {
  return (
    <div className="space-y-3 text-xs">
      <div>
        <div className="font-mono font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
          Event Detail
        </div>
        <div className="grid grid-cols-[minmax(160px,auto)_1fr] gap-x-3 gap-y-0.5 font-mono text-slate-300">
          <div className="text-slate-500">Actor:</div>
          <div>{detail.actor}</div>
          <div className="text-slate-500">Source IP:</div>
          <div>
            {detail.sourceIp}
            {detail.ipTag && <span className="ml-1.5 text-red-400">[{detail.ipTag}]</span>}
          </div>
          <div className="text-slate-500">Device:</div>
          <div>{detail.device}</div>
          {detail.userAgent && (
            <>
              <div className="text-slate-500">User agent:</div>
              <div className="break-all">{detail.userAgent}</div>
            </>
          )}
          {detail.extraDetails?.map(([k, v]) => (
            <Fragment key={k}>
              <div className="text-slate-500">{k}:</div>
              <div>{v}</div>
            </Fragment>
          ))}
        </div>
      </div>

      {detail.sections.map((section) => (
        <div key={section.title}>
          <div className="font-mono font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
            {section.title}
          </div>
          {section.rows && (
            <div className="grid grid-cols-[minmax(160px,auto)_1fr] gap-x-3 gap-y-0.5 font-mono text-slate-300">
              {section.rows.map(([k, v]) => (
                <Fragment key={k}>
                  <div className="text-slate-500">{k}:</div>
                  <div>{v}</div>
                </Fragment>
              ))}
            </div>
          )}
          {section.items && (
            <ul className="space-y-0.5 text-slate-300">
              {section.items.map((r) => (
                <li key={r} className="flex gap-2">
                  <span className="text-red-400/70 flex-shrink-0">•</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  )
}

function renderCell(
  col: SiemColumn,
  value: string,
  event: SiemEventRow,
  isAlert: boolean,
) {
  if (col.key === 'rule') {
    if (!value) return <span className="text-xs text-slate-700">—</span>
    return <span className="font-mono text-xs text-red-400 font-semibold">{value}</span>
  }

  if (col.key === 'action') {
    if (value === 'ALERT') {
      return <span className="text-xs font-bold text-red-400">ALERT</span>
    }
    return <span className="text-xs text-slate-700">PASS</span>
  }

  if (col.key === 'timestamp') {
    return <span className="font-mono text-xs text-slate-400 whitespace-nowrap">{value}</span>
  }

  if (col.key === 'payload') {
    return (
      <div
        className={`font-mono text-xs truncate ${
          isAlert ? 'text-orange-300' : 'text-slate-600'
        }`}
        title={value}
      >
        {value}
      </div>
    )
  }

  if (col.key === 'method') {
    return (
      <span
        className={`font-mono text-xs ${isAlert ? 'text-orange-400' : 'text-slate-500'}`}
      >
        {value}
      </span>
    )
  }

  if (col.key === 'outcome') {
    const isFailure = /FAIL|DENIED|ERROR/i.test(value)
    const isSuccess = /SUCCESS/i.test(value)
    const cls = isFailure
      ? 'text-red-400'
      : isAlert
      ? 'text-orange-300'
      : isSuccess
      ? 'text-slate-300'
      : 'text-slate-500'
    return (
      <div className={`text-xs truncate ${cls}`} title={value}>
        {value}
      </div>
    )
  }

  const monoCls = col.mono ? 'font-mono' : ''
  const color = isAlert ? 'text-slate-200' : 'text-slate-400'
  return (
    <div className={`text-xs truncate ${monoCls} ${color}`} title={value}>
      {value || <span className="text-slate-700">—</span>}
    </div>
  )
}
