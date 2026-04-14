import { useState } from 'react'
import { ArrowLeft, ChevronRight, Terminal, AlertTriangle, Search, Bookmark, ShieldAlert } from 'lucide-react'
import type { ViewState } from '../types'
import { SIEM_LOGS } from '../data'
import { S } from '../styles'

interface Props {
  navigate: (vs: ViewState) => void
}

// ── Histogram data: hourly event counts for core-banking-txn-svc (last 24h)
// Hours from 07:00 (previous day) through 06:00 (current day).
// Baseline traffic is low; attack window (23:00–04:00) spikes visibly.
const HISTOGRAM_HOURS = [
  { label: '07', events: 22, isAttack: false },
  { label: '08', events: 31, isAttack: false },
  { label: '09', events: 29, isAttack: false },
  { label: '10', events: 35, isAttack: false },
  { label: '11', events: 28, isAttack: false },
  { label: '12', events: 33, isAttack: false },
  { label: '13', events: 27, isAttack: false },
  { label: '14', events: 38, isAttack: false },
  { label: '15', events: 32, isAttack: false },
  { label: '16', events: 30, isAttack: false },
  { label: '17', events: 24, isAttack: false },
  { label: '18', events: 19, isAttack: false },
  { label: '19', events: 14, isAttack: false },
  { label: '20', events: 12, isAttack: false },
  { label: '21', events: 10, isAttack: false },
  { label: '22', events: 8, isAttack: false },
  { label: '23', events: 287, isAttack: true },
  { label: '00', events: 412, isAttack: true },
  { label: '01', events: 398, isAttack: true },
  { label: '02', events: 445, isAttack: true },
  { label: '03', events: 367, isAttack: true },
  { label: '04', events: 289, isAttack: true },
  { label: '05', events: 16, isAttack: false },
  { label: '06', events: 11, isAttack: false },
]
const MAX_EVENTS = Math.max(...HISTOGRAM_HOURS.map((h) => h.events))

const SAVED_SEARCHES = [
  { label: 'Log4Shell Active', rule: 'LOG4J-JNDI-001', active: true },
  { label: 'Auth Anomalies', rule: 'AUTH-BRUTE-001', active: false },
  { label: 'High-Freq Failed Auth', rule: null, active: false },
  { label: 'C2 Outbound Attempts', rule: 'C2-BEACON-001', active: false },
  { label: 'Suspicious IAM Activity', rule: null, active: false },
  { label: 'Cross-Account Role Assumptions', rule: null, active: false },
  { label: 'S3 Bucket Policy Changes', rule: null, active: false },
]

const DETECTION_RULES = [
  { id: 'LOG4J-JNDI-001', desc: 'Log4Shell JNDI injection in HTTP headers/body', matches: 12, status: 'firing' },
  { id: 'AUTH-BRUTE-001', desc: 'Brute-force auth threshold exceeded (>5 fail/min)', matches: 0, status: 'active' },
  { id: 'C2-BEACON-001', desc: 'Beaconing pattern to known C2 infrastructure', matches: 0, status: 'active' },
  { id: 'RECON-SCAN-001', desc: 'Systematic endpoint enumeration from single IP', matches: 0, status: 'active' },
]


export default function SiemView({ navigate }: Props) {
  const [filter, setFilter] = useState<'all' | 'alerts'>('alerts')

  const displayedLogs = [...SIEM_LOGS]
    .reverse()
    .filter((e) => filter === 'all' || e.ruleMatched !== null)

  const alertCount = SIEM_LOGS.filter((e) => e.ruleMatched !== null).length

  return (
    <div className="flex flex-col h-[calc(100vh-56px)]">
      {/* ── Nav bar ─────────────────────────────────────────────────────── */}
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

      {/* ── Sidebar + content ───────────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0">
      {/* ── Left sidebar ─────────────────────────────────────────────────── */}
      <div className="w-[188px] flex-shrink-0 bg-slate-900/70 border-r border-slate-800 flex flex-col overflow-y-auto">
        <div className="px-3 py-2.5 border-b border-slate-800">
          <div className="flex items-center gap-1.5 mb-0.5">
            <Terminal size={12} className="text-slate-400" />
            <span className="text-xs font-bold text-slate-300">SIEM</span>
          </div>
          <div className="text-xs text-slate-500">core-banking-txn-svc</div>
        </div>

        {/* Saved searches */}
        <div className="px-2 pt-3 pb-1">
          <div className="flex items-center gap-1 px-1 mb-1.5">
            <Bookmark size={10} className="text-slate-500" />
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Saved Searches
            </span>
          </div>
          {SAVED_SEARCHES.map((s) => (
            <button
              key={s.label}
              className={`w-full flex items-center gap-1.5 px-1.5 py-1 rounded text-xs transition-colors ${
                s.active
                  ? 'bg-slate-700/80 text-slate-100'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${s.active ? 'bg-red-400' : 'bg-slate-600'}`}
              />
              <span className="truncate text-left">{s.label}</span>
            </button>
          ))}
        </div>

        <div className={S.divider} />

        {/* Detection rules */}
        <div className="px-2 pt-2 pb-3">
          <div className="flex items-center gap-1 px-1 mb-1.5">
            <ShieldAlert size={10} className="text-slate-500" />
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Detection Rules
            </span>
          </div>
          {DETECTION_RULES.map((r) => (
            <div key={r.id} className="px-1.5 py-1.5 mb-0.5">
              <div className="flex items-center justify-between gap-1 mb-0.5">
                <span className="font-mono text-xs text-slate-300 truncate">{r.id}</span>
                {r.status === 'firing' ? (
                  <span className="flex-shrink-0 text-xs bg-red-500/20 text-red-400 border border-red-500/30 rounded px-1 py-px font-bold leading-none">
                    {r.matches}
                  </span>
                ) : (
                  <span className="flex-shrink-0 text-xs text-slate-600">—</span>
                )}
              </div>
              <div className="text-xs text-slate-600 leading-snug">{r.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-950">
        {/* Search bar */}
        <div className="flex-shrink-0 px-4 py-2.5 border-b border-slate-800 bg-slate-900/40">
          <div className="flex items-center gap-2">
            <Search size={14} className="text-slate-500 flex-shrink-0" />
            <div className="flex-1 font-mono text-xs text-slate-300 bg-slate-800 border border-slate-700 rounded px-3 py-1.5 overflow-hidden">
              <span className="text-cyan-400">index=</span>
              <span className="text-slate-300">prod </span>
              <span className="text-cyan-400">source=</span>
              <span className="text-slate-300">"core-banking-txn-svc" </span>
              <span className="text-cyan-400">earliest=</span>
              <span className="text-slate-300">-24h </span>
              <span className="text-slate-500">| </span>
              <span className="text-yellow-300">search </span>
              <span className="text-orange-300">"$&#123;jndi"</span>
              <span className="inline-block w-0.5 h-3 bg-slate-400 ml-px align-middle animate-pulse" />
            </div>
            <button className="flex-shrink-0 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold rounded transition-colors">
              Search
            </button>
          </div>
        </div>

        {/* Alert banner */}
        <div className="flex-shrink-0 mx-4 mt-3 rounded-lg border border-red-500/40 bg-red-500/6 px-4 py-2.5">
          <div className="flex items-center gap-3">
            <AlertTriangle size={14} className="text-red-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-sm font-bold text-red-400">LOG4J-JNDI-001</span>
                <span className="text-xs text-red-300 bg-red-500/15 border border-red-500/30 rounded px-1.5 py-0.5 font-bold animate-pulse">
                  ACTIVE
                </span>
                <span className="text-xs text-slate-400">
                  matched{' '}
                  <span className="font-semibold text-red-300">{alertCount} events</span> in the
                  last 6 hours — attack window 23:48–06:14 UTC
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                JNDI lookup expressions detected in HTTP headers/body · 4 distinct source IPs ·
                ThreatConnect correlated
              </div>
            </div>
            <button
              onClick={() =>
                navigate({ view: 'finding-detail', findingId: 'finding-core-banking' })
              }
              className="flex-shrink-0 text-xs text-cyan-400 hover:text-cyan-300 transition-colors whitespace-nowrap"
            >
              View finding →
            </button>
          </div>
        </div>

        {/* Time histogram */}
        <div className="flex-shrink-0 px-4 pt-3 pb-1">
          <div className="flex items-center justify-between mb-1.5">
            <span className={S.label}>Event Count — Last 24h</span>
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
            {HISTOGRAM_HOURS.map((h) => (
              <div
                key={h.label}
                className="flex-1 min-w-0 flex flex-col justify-end"
                title={`${h.label}:00 — ${h.events.toLocaleString()} events${h.isAttack ? ' (attack window)' : ''}`}
              >
                <div
                  className={`rounded-t-sm transition-colors ${
                    h.isAttack ? 'bg-red-500' : 'bg-slate-600'
                  }`}
                  style={{ height: `${Math.max(3, (h.events / MAX_EVENTS) * 100)}%` }}
                />
              </div>
            ))}
          </div>
          {/* Hour labels — show every 4th */}
          <div className="flex mt-0.5 px-1">
            {HISTOGRAM_HOURS.map((h, i) => (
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
          <div className="flex items-center justify-between mb-2 pt-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">
                {displayedLogs.length} events
                {filter === 'alerts' && (
                  <span className="text-slate-600"> · filtered to alerts</span>
                )}
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs">
              <button
                onClick={() => setFilter('alerts')}
                className={`px-2 py-0.5 rounded transition-colors ${
                  filter === 'alerts'
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                Alerts only
              </button>
              <button
                onClick={() => setFilter('all')}
                className={`px-2 py-0.5 rounded transition-colors ${
                  filter === 'all'
                    ? 'bg-slate-700 text-slate-200 border border-slate-600'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                All events
              </button>
            </div>
          </div>

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-700/60">
                <th className="pb-1.5 pr-4 text-xs font-medium text-slate-400 uppercase tracking-wider whitespace-nowrap">
                  Timestamp
                </th>
                <th className="pb-1.5 pr-4 text-xs font-medium text-slate-400 uppercase tracking-wider whitespace-nowrap">
                  Rule
                </th>
                <th className="pb-1.5 pr-4 text-xs font-medium text-slate-400 uppercase tracking-wider whitespace-nowrap">
                  Source IP
                </th>
                <th className="pb-1.5 pr-3 text-xs font-medium text-slate-400 uppercase tracking-wider whitespace-nowrap">
                  Method
                </th>
                <th className="pb-1.5 pr-4 text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Endpoint
                </th>
                <th className="pb-1.5 pr-3 text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Payload
                </th>
                <th className="pb-1.5 text-xs font-medium text-slate-400 uppercase tracking-wider whitespace-nowrap">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {displayedLogs.map((event) => {
                const isAlert = event.ruleMatched !== null
                return (
                  <tr
                    key={event.id}
                    className={`border-b border-slate-800/60 hover:bg-slate-800/30 transition-colors group ${
                      isAlert ? 'border-l-2 border-l-red-500/70 bg-red-500/4' : ''
                    }`}
                  >
                    {/* Timestamp */}
                    <td className="py-1.5 pr-4 align-top whitespace-nowrap">
                      <span className="font-mono text-xs text-slate-400">
                        {event.timestamp}
                      </span>
                    </td>

                    {/* Rule */}
                    <td className="py-1.5 pr-4 align-top whitespace-nowrap">
                      {event.ruleMatched ? (
                        <span className="font-mono text-xs text-red-400 font-semibold">
                          {event.ruleMatched}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-700">—</span>
                      )}
                    </td>

                    {/* Source IP + label */}
                    <td className="py-1.5 pr-4 align-top whitespace-nowrap">
                      <div className="font-mono text-xs text-slate-300">{event.sourceIp}</div>
                      {event.sourceLabel && (
                        <div
                          className={`text-xs mt-0.5 ${
                            isAlert ? 'text-red-500/70' : 'text-slate-600'
                          }`}
                        >
                          {event.sourceLabel}
                        </div>
                      )}
                    </td>

                    {/* Method */}
                    <td className="py-1.5 pr-3 align-top whitespace-nowrap">
                      <span
                        className={`font-mono text-xs ${
                          isAlert ? 'text-orange-400' : 'text-slate-500'
                        }`}
                      >
                        {event.method}
                      </span>
                    </td>

                    {/* Endpoint */}
                    <td className="py-1.5 pr-4 align-top max-w-[180px]">
                      <span className="font-mono text-xs text-slate-400 truncate block">
                        {event.uri}
                      </span>
                    </td>

                    {/* Payload */}
                    <td className="py-1.5 pr-3 align-top max-w-[320px]">
                      <div
                        className={`font-mono text-xs truncate ${
                          isAlert ? 'text-orange-300' : 'text-slate-600'
                        }`}
                        title={event.payload}
                      >
                        {event.payload}
                      </div>
                    </td>

                    {/* Action */}
                    <td className="py-1.5 align-top">
                      {event.action === 'ALERT' ? (
                        <span className="text-xs font-bold text-red-400">ALERT</span>
                      ) : (
                        <span className="text-xs text-slate-700">PASS</span>
                      )}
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
