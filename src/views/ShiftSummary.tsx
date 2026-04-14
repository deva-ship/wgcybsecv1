import { Trophy, TrendingUp, ArrowRight, ArrowLeft, CheckCircle, Bot, Zap, ChevronRight } from 'lucide-react'
import type { ViewState } from '../types'
import { SKILL_MAP } from '../data'
import MonoText from '../components/MonoText'
import { S } from '../styles'

interface Props {
  navigate: (vs: ViewState) => void
}

// ─── Score data ────────────────────────────────────────────────────────────

const TOTAL_SCORE = 87
const TOTAL_MAX = 100

const DIMENSIONS = [
  {
    name: 'Risk Reasoning',
    score: 35,
    max: 40,
    color: 'emerald',
    barColor: 'bg-emerald-500',
    textColor: 'text-emerald-400',
    borderColor: 'border-emerald-500/30',
    bgColor: 'bg-emerald-500/5',
    feedback:
      'Correctly assessed 5 of 7 true risk levels. Strong justification on both scanner overrides. Bonus points for documented evidence trail (CHG-3847, CHG-1204).',
  },
  {
    name: 'Remediation Quality',
    score: 22,
    max: 25,
    color: 'cyan',
    barColor: 'bg-cyan-500',
    textColor: 'text-cyan-400',
    borderColor: 'border-cyan-500/30',
    bgColor: 'bg-cyan-500/5',
    feedback:
      'SLAs were appropriately tiered (24h for Critical, 7 days for High, 30 days for Low with mitigation). Remediation options were technically accurate. Minor deduction: patch pathway for dev-test-sandbox-01 not specified.',
  },
  {
    name: 'Technical Accuracy',
    score: 18,
    max: 20,
    color: 'blue',
    barColor: 'bg-blue-500',
    textColor: 'text-blue-400',
    borderColor: 'border-blue-500/30',
    bgColor: 'bg-blue-500/5',
    feedback:
      'Accurate CVSS interpretation and exploit chain analysis throughout. Correctly identified JNDI callback as the critical step in the Log4Shell chain. Minor gap: Java version dependency nuances in the payroll-system entry.',
  },
  {
    name: 'AI Usage Quality',
    score: 12,
    max: 15,
    color: 'pink',
    barColor: 'bg-pink-500',
    textColor: 'text-pink-400',
    borderColor: 'border-pink-500/30',
    bgColor: 'bg-pink-500/5',
    feedback:
      'You asked the Copilot targeted, technical questions and verified its suggestions before acting — the right collaboration pattern. Deduction: you accepted the Copilot\'s framing on the payroll-system entry without cross-checking the CMDB data classification.',
  },
]

// ─── Quantum Leap assets ──────────────────────────────────────────────────

const QUANTUM_LEAPS = [
  {
    assetId: 'marketing-microsite',
    scannerRating: 'Critical 10.0',
    analystRating: 'Low',
    headline: 'JNDI mitigation breaks the exploit chain',
    explanation:
      'You identified that -Dlog4j2.formatMsgNoLookups=true was applied on 2026-03-05 (CHG-3847) and understood that without the outbound JNDI callback, Log4Shell cannot deliver its payload — regardless of what version of Log4j is running. You verified the mitigation via the change history rather than trusting the scanner\'s version-based flag. You also factored in the asset\'s Tier 4 classification and Public data designation. Scanner saw Log4j 2.14.1. You saw a broken exploit chain on a non-critical asset.',
    evidence: ['CHG-3847', '-Dlog4j2.formatMsgNoLookups=true', 'Tier 4 / No PII'],
  },
  {
    assetId: 'legacy-reporting-server',
    scannerRating: 'Critical 10.0',
    analystRating: 'Low',
    headline: 'No outbound internet = no JNDI callback',
    explanation:
      'You found the 2019 network isolation record (CHG-1204) and understood that Log4Shell requires the target to initiate an outbound connection to attacker-controlled JNDI infrastructure. A host that cannot make outbound internet connections cannot complete the exploit — the attack path is a dead end before it reaches the payload stage. Scanner saw Log4j 2.14.1. You saw a host that can\'t complete the attack.',
    evidence: ['CHG-1204', 'fin-reporting-isolated / 172.16.100.0/24', 'Outbound disabled since 2019'],
  },
]

// ─── Next shift preview ───────────────────────────────────────────────────

const NEXT_SHIFT = {
  id: 'SEC-5019',
  number: 5,
  title: 'Insider Threat Investigation',
  description:
    "HR has flagged unusual data access patterns from a recently terminated employee. You'll analyze audit logs, scope what data was accessed, and determine whether a breach notification is required under GLBA.",
  skills: ['Log Analysis', 'Data Classification', 'Breach Assessment'],
  difficulty: 'Intermediate',
}

// ─── Skill bar component ──────────────────────────────────────────────────

function SkillBar({ name, before, after, max }: { name: string; before: number; after: number; max: number }) {
  const beforePct = (before / max) * 100
  const afterPct = (after / max) * 100
  const delta = after - before

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm text-slate-300">{name}</span>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-slate-500">{before}</span>
          <ArrowRight size={10} className="text-slate-600" />
          <span className="font-mono text-xs text-emerald-400 font-semibold">{after}</span>
          <span className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded px-1.5 py-0 font-semibold leading-5">
            +{delta}
          </span>
        </div>
      </div>
      <div className="relative h-2 bg-slate-800 rounded-full overflow-hidden">
        {/* Before bar */}
        <div
          className="absolute left-0 top-0 h-full bg-slate-600 rounded-full"
          style={{ width: `${beforePct}%` }}
        />
        {/* Gain extension */}
        <div
          className="absolute top-0 h-full bg-emerald-500 rounded-full transition-all duration-700"
          style={{ left: `${beforePct}%`, width: `${afterPct - beforePct}%` }}
        />
      </div>
      <div className="flex justify-between mt-0.5">
        <span className="text-xs text-slate-600">0</span>
        <span className="text-xs text-slate-600">{max}</span>
      </div>
    </div>
  )
}

// ─── Main view ────────────────────────────────────────────────────────────

export default function ShiftSummary({ navigate }: Props) {
  const scorePct = (TOTAL_SCORE / TOTAL_MAX) * 100

  return (
    <div className="flex flex-col h-[calc(100vh-56px)]">
      {/* Nav bar */}
      <div className="flex-shrink-0 flex items-center gap-2 px-4 py-2 border-b border-slate-800/60 bg-slate-900/20">
        <button
          onClick={() => navigate({ view: 'home' })}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
        >
          <ArrowLeft size={12} />
          Workspace
        </button>
        <ChevronRight size={11} className="text-slate-700" />
        <span className="text-xs text-slate-500">Shift Summary</span>
      </div>
      <div className="flex-1 overflow-y-auto">
    <div className="max-w-[1100px] mx-auto px-6 py-6 pb-16">
      {/* ── Score banner ───────────────────────────────────────────────── */}
      <div className="mb-8 bg-slate-900 border border-slate-800 rounded-xl p-6 flex items-center gap-8">
        {/* Big score */}
        <div className="flex-shrink-0 text-center">
          <div className="relative inline-flex items-center justify-center w-28 h-28">
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="44" fill="none" stroke="rgb(30 41 59)" strokeWidth="8" />
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="rgb(52 211 153)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 44}`}
                strokeDashoffset={`${2 * Math.PI * 44 * (1 - scorePct / 100)}`}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="relative text-center">
              <div className="text-3xl font-bold text-white leading-none">{TOTAL_SCORE}</div>
              <div className="text-xs text-slate-500 font-mono">/{TOTAL_MAX}</div>
            </div>
          </div>
          <div className="mt-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
            Strong
          </div>
        </div>

        {/* Score detail */}
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-white mb-1">Shift Complete — SEC-5012</h1>
          <p className="text-slate-400 text-sm mb-4">
            Log4Shell triage · 7 assets reviewed · 2 scanner overrides correctly justified
          </p>
          <div className="grid grid-cols-4 gap-3">
            {DIMENSIONS.map((dim) => (
              <div key={dim.name} className={`rounded-lg border px-3 py-2.5 ${dim.borderColor} ${dim.bgColor}`}>
                <div className={`text-lg font-bold font-mono ${dim.textColor}`}>
                  {dim.score}
                  <span className="text-xs text-slate-600 font-normal">/{dim.max}</span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5 leading-tight">{dim.name}</div>
                <div className="mt-1.5 h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${dim.barColor}`}
                    style={{ width: `${(dim.score / dim.max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── QUANTUM LEAP ACHIEVEMENT ────────────────────────────────────── */}
      <div className="mb-8 rounded-xl border border-amber-500/40 bg-amber-500/4 overflow-hidden">
        {/* Achievement header */}
        <div className="flex items-center gap-3 px-6 py-4 bg-amber-500/8 border-b border-amber-500/25">
          <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center flex-shrink-0">
            <Trophy size={20} className="text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-amber-400 uppercase tracking-wide">
                Quantum Leap Achieved
              </span>
              <Zap size={14} className="text-amber-400" />
            </div>
            <p className="text-sm text-slate-400 mt-0.5">
              You overrode the scanner on 2 findings — and you were right both times. This is the
              core skill this course is built to develop.
            </p>
          </div>
          <div className="ml-auto flex-shrink-0 text-right">
            <div className="font-mono text-2xl font-bold text-amber-400">2</div>
            <div className="text-xs text-slate-500">correct overrides</div>
          </div>
        </div>

        {/* Two asset cards */}
        <div className="grid grid-cols-2 divide-x divide-amber-500/15">
          {QUANTUM_LEAPS.map((ql) => (
            <div key={ql.assetId} className="px-6 py-5">
              {/* Asset name + score comparison */}
              <div className="flex items-center gap-3 mb-3 flex-wrap">
                <MonoText className="text-sm font-semibold text-slate-100">
                  {ql.assetId}
                </MonoText>
                <div className="flex items-center gap-1.5 text-xs flex-shrink-0">
                  <span className="bg-red-500/15 text-red-400 border border-red-500/30 rounded px-1.5 py-0.5 font-mono font-semibold line-through opacity-60">
                    {ql.scannerRating}
                  </span>
                  <ArrowRight size={10} className="text-slate-600" />
                  <span className="bg-blue-500/15 text-blue-400 border border-blue-500/30 rounded px-1.5 py-0.5 font-semibold">
                    {ql.analystRating}
                  </span>
                  <CheckCircle size={12} className="text-emerald-400" />
                  <span className="text-emerald-400 font-semibold">Correct</span>
                </div>
              </div>

              {/* Headline */}
              <div className="text-sm font-semibold text-amber-300 mb-2">{ql.headline}</div>

              {/* Explanation */}
              <p className="text-sm text-slate-400 leading-relaxed mb-3">{ql.explanation}</p>

              {/* Evidence chips */}
              <div className="flex flex-wrap gap-1.5">
                <span className="text-xs text-slate-500 self-center">Evidence used:</span>
                {ql.evidence.map((ev) => (
                  <span
                    key={ev}
                    className="font-mono text-xs text-slate-400 bg-slate-800 border border-slate-700 rounded px-2 py-0.5"
                  >
                    {ev}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer note */}
        <div className="px-6 py-3 border-t border-amber-500/15 bg-amber-500/3">
          <p className="text-xs text-slate-500">
            <span className="text-amber-400 font-semibold">Why this matters: </span>
            Flagging all 7 findings as Critical would have sent the remediation team chasing 5
            false priorities. Your contextual analysis correctly identified 2 Critical, 2 High,
            and 3 Low risks — meaning the team can focus the next 24 hours where it actually
            counts.
          </p>
        </div>
      </div>

      {/* ── Bottom row: skill map + dimension feedback + next shift ─────── */}
      <div className="grid grid-cols-3 gap-5">
        {/* Skill map */}
        <div className={`${S.card} p-5`}>
          <div className={`${S.sectionTitle} flex items-center gap-2`}>
            <TrendingUp size={13} className="text-cyan-400" />
            Skill Progression
          </div>
          <div className="space-y-5">
            {SKILL_MAP.map((skill) => (
              <SkillBar
                key={skill.name}
                name={skill.name}
                before={skill.before}
                after={skill.after}
                max={skill.max}
              />
            ))}
          </div>
        </div>

        {/* Dimension feedback */}
        <div className={`${S.card} p-5`}>
          <div className={`${S.sectionTitle} flex items-center gap-2`}>
            Score Breakdown
          </div>
          <div className="space-y-3">
            {DIMENSIONS.map((dim) => (
              <div
                key={dim.name}
                className={`rounded-lg border px-3 py-2.5 ${dim.borderColor} ${dim.bgColor}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-sm font-bold font-mono ${dim.textColor}`}>
                    {dim.score}/{dim.max}
                  </span>
                  <span className="text-xs text-slate-400">{dim.name}</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{dim.feedback}</p>
              </div>
            ))}
          </div>
        </div>

        {/* AI feedback + next shift */}
        <div className="space-y-4">
          {/* AI usage feedback */}
          <div className={`${S.card} p-5`}>
            <div className={`${S.sectionTitle} flex items-center gap-2`}>
              <Bot size={13} className="text-pink-400" />
              AI Collaboration Feedback
            </div>
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle size={13} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-slate-400 leading-relaxed">
                  You asked the Copilot a precise technical question about JNDI mechanics and used
                  the answer to guide your investigation — not to shortcut it.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle size={13} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-slate-400 leading-relaxed">
                  When the Copilot pushed back on marketing-microsite and declined to give a
                  rating, you went to verify the change history yourself. That's the right
                  pattern.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="w-3 h-3 rounded-full border border-yellow-500/50 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-slate-500 leading-relaxed">
                  Room to grow: on the payroll-system entry, you accepted the Copilot's framing
                  without cross-checking the data classification in the CMDB.
                </p>
              </div>
            </div>
          </div>

          {/* Next shift preview */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 hover:border-slate-700 transition-colors cursor-pointer group">
            <div className="flex items-center gap-2 mb-2">
              <span className={`${S.badge.cyan} flex-shrink-0`}>Next shift</span>
              <span className="text-xs text-slate-500 font-mono">{NEXT_SHIFT.id}</span>
            </div>
            <div className="text-sm font-semibold text-slate-200 mb-1.5 group-hover:text-white transition-colors">
              Shift {NEXT_SHIFT.number} — {NEXT_SHIFT.title}
            </div>
            <p className="text-xs text-slate-500 leading-relaxed mb-3">
              {NEXT_SHIFT.description}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              {NEXT_SHIFT.skills.map((s) => (
                <span key={s} className={S.badge.slate}>
                  {s}
                </span>
              ))}
              <span className={`${S.badge.yellow} ml-auto flex-shrink-0`}>
                {NEXT_SHIFT.difficulty}
              </span>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-cyan-400 group-hover:text-cyan-300 transition-colors">
              Start next shift
              <ChevronRight size={12} />
            </div>
          </div>

        </div>
      </div>
    </div>
      </div>
    </div>
  )
}
