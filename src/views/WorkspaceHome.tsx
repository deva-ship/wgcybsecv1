import { useState } from 'react'
import { Hash, MessageSquare, Bot, AlertTriangle, Bell, ArrowLeft, ChevronRight, Info, Sparkles } from 'lucide-react'
import type { InvestigationStep, ViewState, ChatMessage } from '../types'
import { activeScenario } from '../scenarios'
import ToolTile from '../components/ToolTile'

interface Props {
  navigate: (vs: ViewState) => void
  markStep: (step: InvestigationStep) => void
}

type Channel = 'soc-alerts' | 'priya-dm'

function MessageThread({ messages }: { messages: ChatMessage[] }) {
  return (
    <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
      {messages.map((msg) => (
        <div key={msg.id} className="flex gap-2.5">
          {/* Avatar */}
          <div className="flex-shrink-0 mt-0.5">
            {msg.isBot ? (
              <div className="w-8 h-8 rounded bg-orange-500/20 border border-orange-500/30 flex items-center justify-center">
                <Bot size={14} className="text-orange-400" />
              </div>
            ) : (
              <div className="w-8 h-8 rounded bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-xs font-bold text-white">
                {initialsOf(msg.sender)}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-sm font-semibold text-slate-200">{msg.sender}</span>
              {msg.senderRole && (
                <span className="text-xs text-slate-500">{msg.senderRole}</span>
              )}
              <span className="text-xs text-slate-600">{msg.timestamp}</span>
            </div>
            <div
              className="text-sm text-slate-300 leading-relaxed whitespace-pre-line"
              style={{ wordBreak: 'break-word' }}
            >
              {msg.content}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export default function WorkspaceHome({ navigate, markStep }: Props) {
  const [activeChannel, setActiveChannel] = useState<Channel>('soc-alerts')
  const [slackOpen, setSlackOpen] = useState(false)
  const [hoveredStep, setHoveredStep] = useState<number | null>(null)

  const scenario = activeScenario()
  const { home, slack } = scenario

  const dmSender = slack.priyaDm[0]?.sender ?? 'Priya Menon'

  const handleToolClick = (tileId: string) => {
    if (tileId === 'vuln-dashboard') navigate({ view: 'vuln-dashboard' })
    else if (tileId === 'siem') navigate({ view: 'siem' })
    else if (tileId === 'cmdb') navigate({ view: 'cmdb' })
    else if (tileId === 'identity') navigate({ view: 'identity' })
    else if (tileId === 'tickets') navigate({ view: 'kanban' })
  }

  const slackMessageCount = slack.socAlertsChannel.length + slack.priyaDm.length

  // ── Slack view ────────────────────────────────────────────────────────────
  if (slackOpen) {
    return (
      <div className="flex flex-col h-[calc(100vh-56px)]">
        {/* Back bar */}
        <div className="flex-shrink-0 flex items-center gap-2 px-4 py-2 border-b border-slate-800/60 bg-slate-900/20">
          <button
            onClick={() => setSlackOpen(false)}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft size={12} />
            Home
          </button>
          <ChevronRight size={11} className="text-slate-700" />
          <span className="text-xs text-slate-500">Meridian SecOps — Slack</span>
        </div>

        {/* Slack layout */}
        <div className="flex flex-1 min-h-0">
          {/* Narrow nav sidebar */}
          <div className="w-[180px] flex-shrink-0 bg-slate-900/80 border-r border-slate-800 flex flex-col">
            <div className="px-3 py-3 border-b border-slate-800">
              <div className="text-xs font-bold text-slate-200 truncate">Meridian SecOps</div>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                <span className="text-xs text-slate-500 truncate">shift active</span>
              </div>
            </div>

            {/* Channels */}
            <div className="px-2 pt-3 pb-1">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1 mb-1">
                Channels
              </div>
              <button
                onClick={() => setActiveChannel('soc-alerts')}
                className={`w-full flex items-center gap-1.5 px-1.5 py-1 rounded text-sm transition-colors ${
                  activeChannel === 'soc-alerts'
                    ? 'bg-slate-700/80 text-slate-100'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Hash size={12} className="flex-shrink-0" />
                <span className="truncate text-xs">soc-alerts</span>
                <span className="ml-auto flex-shrink-0 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold leading-none">
                  {slack.socAlertsChannel.length}
                </span>
              </button>
              {['general', 'incidents', 'threat-intel'].map((ch) => (
                <button
                  key={ch}
                  className="w-full flex items-center gap-1.5 px-1.5 py-1 rounded text-xs text-slate-500 hover:text-slate-400 hover:bg-slate-800/50 transition-colors"
                >
                  <Hash size={12} className="flex-shrink-0" />
                  <span className="truncate">{ch}</span>
                </button>
              ))}
            </div>

            {/* DMs */}
            <div className="px-2 pt-3 pb-1">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1 mb-1">
                Direct Messages
              </div>
              <button
                onClick={() => setActiveChannel('priya-dm')}
                className={`w-full flex items-center gap-1.5 px-1.5 py-1 rounded text-sm transition-colors ${
                  activeChannel === 'priya-dm'
                    ? 'bg-slate-700/80 text-slate-100'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <div className="flex-shrink-0 w-3 h-3 rounded-full bg-gradient-to-br from-purple-500 to-pink-500" />
                <span className="truncate text-xs">{dmSender}</span>
                <span className="ml-auto flex-shrink-0 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold leading-none">
                  {slack.priyaDm.length}
                </span>
              </button>
              {['Marcus Webb', 'OktaBot'].map((name) => (
                <button
                  key={name}
                  className="w-full flex items-center gap-1.5 px-1.5 py-1 rounded text-xs text-slate-500 hover:text-slate-400 hover:bg-slate-800/50 transition-colors"
                >
                  <div className="flex-shrink-0 w-3 h-3 rounded-full bg-slate-700" />
                  <span className="truncate">{name}</span>
                </button>
              ))}
            </div>

            <div className="flex-1" />

            <div className="px-2 pb-3 border-t border-slate-800 pt-2">
              <button className="w-full flex items-center gap-1.5 px-1.5 py-1 rounded text-xs text-slate-500 hover:text-slate-400 hover:bg-slate-800/50 transition-colors">
                <Bell size={11} />
                <span>Notifications</span>
              </button>
            </div>
          </div>

          {/* Message content area */}
          <div className="flex-1 flex flex-col min-w-0 bg-slate-950">
            <div className="flex-shrink-0 flex items-center gap-2 px-3 py-2.5 border-b border-slate-800">
              {activeChannel === 'soc-alerts' ? (
                <>
                  <Hash size={14} className="text-slate-400" />
                  <span className="text-sm font-semibold text-slate-200">soc-alerts</span>
                  <span className="text-xs text-slate-500 ml-1">automated scanner notifications</span>
                </>
              ) : (
                <>
                  <MessageSquare size={14} className="text-slate-400" />
                  <span className="text-sm font-semibold text-slate-200">{dmSender}</span>
                  <span className="text-xs text-slate-500 ml-1">
                    {slack.priyaDm[0]?.senderRole ?? 'Senior Security Analyst'}
                  </span>
                </>
              )}
            </div>

            {activeChannel === 'soc-alerts' ? (
              <MessageThread messages={slack.socAlertsChannel} />
            ) : (
              <MessageThread messages={slack.priyaDm} />
            )}

            <div className="flex-shrink-0 px-3 py-2 border-t border-slate-800">
              <div className="flex items-center gap-2 bg-slate-800/60 border border-slate-700 rounded-lg px-3 py-1.5">
                <span className="text-xs text-slate-500 flex-1">
                  {activeChannel === 'soc-alerts' ? 'Message #soc-alerts' : `Message ${dmSender}`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── Default home view ─────────────────────────────────────────────────────
  return (
    <div className="overflow-y-auto h-[calc(100vh-56px)]">
      <div className="px-6 py-5 max-w-4xl mx-auto">

        {/* Shift header */}
        <div className="mb-3">
          <div className="flex items-center gap-2 mb-1.5">
            <AlertTriangle size={14} className="text-red-400" />
            <span className="text-xs font-semibold text-red-400 uppercase tracking-wider">
              {home.incidentBannerLabel}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 leading-tight">{home.heading}</h1>
        </div>

        {/* Practice microcopy */}
        <div className="mb-5 flex items-center gap-2 text-xs text-slate-500">
          <Sparkles size={11} className="text-slate-500" />
          <span className="uppercase tracking-wider font-semibold">Practice:</span>
          <span>identity forensics</span>
          <span className="text-slate-700">·</span>
          <span>log correlation</span>
          <span className="text-slate-700">·</span>
          <span>incident reporting</span>
        </div>

        {/* Shift Brief */}
        <div className="relative mb-5">
          <div className="bg-slate-900 border border-slate-800 rounded-lg px-5 py-4">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Shift Brief
            </div>
            <ol className="space-y-2.5 text-sm">
              {home.shiftBriefSteps.map((step, i) => (
                <li
                  key={i}
                  className="group flex gap-2.5 cursor-default"
                  onMouseEnter={() => step.tooltip && setHoveredStep(i)}
                  onMouseLeave={() => setHoveredStep((s) => (s === i ? null : s))}
                >
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs text-slate-400 font-mono">
                    {i + 1}
                  </span>
                  <span className="text-slate-400">
                    <span className="font-semibold text-slate-100">{step.lead}</span>
                    {step.body}
                    {step.tooltip && (
                      <Info
                        size={11}
                        className="inline-block align-middle ml-1.5 text-slate-500 group-hover:text-slate-300 transition-colors"
                      />
                    )}
                    {step.note && (
                      <span className="italic text-slate-500">{step.note}</span>
                    )}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Priya's Note — fixed at top-right of Shift Brief card */}
          <div
            className={`absolute left-full top-0 ml-5 w-72 transition-opacity duration-150 pointer-events-none ${
              hoveredStep !== null && home.shiftBriefSteps[hoveredStep]?.tooltip
                ? 'opacity-100'
                : 'opacity-0'
            }`}
          >
            <div className="bg-slate-800 border border-slate-700 border-l-2 border-l-pink-500 rounded-lg px-4 py-3 shadow-lg">
              <div className="text-xs font-semibold text-pink-400 uppercase tracking-wider mb-2">
                Priya's Note
              </div>
              <div className="text-xs text-slate-300 leading-relaxed">
                {hoveredStep !== null ? home.shiftBriefSteps[hoveredStep]?.tooltip : ''}
              </div>
            </div>
          </div>
        </div>

        {/* Workspace Tools */}
        <div>
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            Workspace Tools
          </div>
          <div className="grid grid-cols-2 gap-3">
            {/* Slack card */}
            <ToolTile
              name="Slack"
              description="Team messages and automated alerts"
              icon="MessageSquare"
              badge={{ count: slackMessageCount, label: 'Messages', color: 'orange' }}
              onClick={() => {
                markStep('slack')
                setSlackOpen(true)
              }}
            />
            {/* Security tool tiles */}
            {home.toolTiles.map((tile) => (
              <ToolTile
                key={tile.id}
                name={tile.name}
                description={tile.description}
                icon={tile.icon}
                badge={tile.badge}
                onClick={() => handleToolClick(tile.id)}
              />
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
