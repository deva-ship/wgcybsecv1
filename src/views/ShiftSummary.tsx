import {
  Trophy,
  TrendingUp,
  ArrowRight,
  ArrowLeft,
  ClipboardCheck,
  Zap,
  ChevronRight,
} from 'lucide-react'
import type { ViewState } from '../types'
import { activeScenario } from '../scenarios'
import type { ShiftSummaryDimension } from '../scenarios/types'
import { S } from '../styles'

interface Props {
  navigate: (vs: ViewState) => void
}

// Accent → Tailwind class bundle.
const ACCENT: Record<
  ShiftSummaryDimension['accent'],
  { text: string; border: string; bg: string; bar: string }
> = {
  emerald: {
    text: 'text-emerald-400',
    border: 'border-emerald-500/30',
    bg: 'bg-emerald-500/5',
    bar: 'bg-emerald-500',
  },
  cyan: {
    text: 'text-cyan-400',
    border: 'border-cyan-500/30',
    bg: 'bg-cyan-500/5',
    bar: 'bg-cyan-500',
  },
  amber: {
    text: 'text-amber-400',
    border: 'border-amber-500/30',
    bg: 'bg-amber-500/5',
    bar: 'bg-amber-500',
  },
  red: {
    text: 'text-red-400',
    border: 'border-red-500/30',
    bg: 'bg-red-500/5',
    bar: 'bg-red-500',
  },
  slate: {
    text: 'text-slate-300',
    border: 'border-slate-700',
    bg: 'bg-slate-800/40',
    bar: 'bg-slate-500',
  },
  blue: {
    text: 'text-blue-400',
    border: 'border-blue-500/30',
    bg: 'bg-blue-500/5',
    bar: 'bg-blue-500',
  },
}

function SkillBar({
  name,
  before,
  after,
  max,
}: {
  name: string
  before: number
  after: number
  max: number
}) {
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
        <div
          className="absolute left-0 top-0 h-full bg-slate-600 rounded-full"
          style={{ width: `${beforePct}%` }}
        />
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

export default function ShiftSummary({ navigate }: Props) {
  const scenario = activeScenario()
  const summary = scenario.shiftSummary
  const task = scenario.task

  const scorePct = (summary.totalScore / summary.totalMax) * 100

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
        <div className="max-w-[1100px] mx-auto px-6 py-4 pb-8">
          {/* ── Score banner ─────────────────────────────────────────────── */}
          <div className="mb-6 bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-8">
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
                  <div className="text-3xl font-bold text-white leading-none">
                    {summary.totalScore}
                  </div>
                  <div className="text-xs text-slate-500 font-mono">/{summary.totalMax}</div>
                </div>
              </div>
              <div className="mt-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                {summary.ratingLabel}
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-white mb-1">
                Shift Complete: {task.id}
              </h1>
              <p className="text-slate-400 text-sm mb-4">{task.title}</p>
              <div
                className="grid gap-3"
                style={{
                  gridTemplateColumns: `repeat(${summary.dimensions.length}, minmax(0, 1fr))`,
                }}
              >
                {summary.dimensions.map((dim) => {
                  const acc = ACCENT[dim.accent]
                  return (
                    <div
                      key={dim.name}
                      className={`rounded-lg border px-3 py-2.5 ${acc.border} ${acc.bg}`}
                    >
                      <div className={`text-lg font-bold font-mono ${acc.text}`}>
                        {dim.score}
                        <span className="text-xs text-slate-600 font-normal">/{dim.max}</span>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5 leading-tight">{dim.name}</div>
                      <div className="mt-1.5 h-1 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${acc.bar}`}
                          style={{ width: `${(dim.score / dim.max) * 100}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* ── Quantum Leap callout ─────────────────────────────────────── */}
          <div className="mb-6 rounded-xl border border-amber-500/40 bg-amber-500/4 overflow-hidden">
            <div className="flex items-center gap-3 px-6 py-3 bg-amber-500/8 border-b border-amber-500/25">
              <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center flex-shrink-0">
                <Trophy size={20} className="text-amber-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold text-amber-400 uppercase tracking-wide">
                    {summary.quantumLeap.title} Achieved
                  </span>
                  <Zap size={14} className="text-amber-400" />
                </div>
                <p className="text-sm text-slate-400 mt-0.5">
                  The skill moment this shift was built to develop.
                </p>
              </div>
            </div>

            <div className="px-6 py-4">
              <p className="text-sm text-slate-300 leading-relaxed">
                {summary.quantumLeap.description}
              </p>
            </div>
          </div>

          {/* ── Bottom row: skill progression + score breakdown ──────────── */}
          <div className="grid grid-cols-5 gap-5 items-stretch">
            {/* Skill progression */}
            <div className={`${S.card} p-4 flex flex-col col-span-2`}>
              <div className={`${S.sectionTitle} flex items-center gap-2`}>
                <TrendingUp size={13} className="text-cyan-400" />
                Skill Progression
              </div>
              <div className="flex-1 flex flex-col justify-around gap-4 pt-1">
                {summary.skillMap.map((skill) => (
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

            {/* Score breakdown — 2x2 matrix */}
            <div className={`${S.card} p-4 flex flex-col col-span-3`}>
              <div className={`${S.sectionTitle} flex items-center gap-2`}>
                <ClipboardCheck size={13} className="text-cyan-400" />
                Score Breakdown
              </div>
              <div className="flex-1 grid grid-cols-2 grid-rows-2 gap-3">
                {summary.dimensions.map((dim) => {
                  const acc = ACCENT[dim.accent]
                  return (
                    <div
                      key={dim.name}
                      className={`rounded-lg border px-4 py-2.5 flex flex-col ${acc.border} ${acc.bg}`}
                    >
                      <div className="flex items-baseline gap-2 mb-1.5">
                        <span className={`text-base font-bold font-mono ${acc.text}`}>
                          {dim.score}/{dim.max}
                        </span>
                        <span className="text-sm text-slate-200 font-medium leading-tight">
                          {dim.name}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400 leading-relaxed">{dim.feedback}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
