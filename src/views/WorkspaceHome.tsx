import { useState } from 'react'
import { Hash, MessageSquare, Bot, AlertTriangle, ChevronRight, Bell } from 'lucide-react'
import type { ViewState, ChatMessage } from '../types'
import { SOC_ALERTS_CHANNEL, PRIYA_DM, TOOL_TILES } from '../data'
import ToolTile from '../components/ToolTile'

interface Props {
  navigate: (vs: ViewState) => void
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
                PM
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

export default function WorkspaceHome({ navigate }: Props) {
  const [activeChannel, setActiveChannel] = useState<Channel>('soc-alerts')

  const handleToolClick = (tileId: string) => {
    if (tileId === 'vuln-dashboard') navigate({ view: 'vuln-dashboard' })
    // other tiles: no-op for now
  }

  return (
    <div className="flex h-[calc(100vh-92px)]">
      {/* ── Slack-style left panel ───────────────────────────────────────── */}
      <div className="flex flex-shrink-0 w-[420px] border-r border-slate-800">
        {/* Narrow nav sidebar */}
        <div className="w-[160px] flex-shrink-0 bg-slate-900/80 border-r border-slate-800 flex flex-col">
          {/* Workspace name */}
          <div className="px-3 py-3 border-b border-slate-800">
            <div className="text-xs font-bold text-slate-200 truncate">Meridian SecOps</div>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0"></span>
              <span className="text-xs text-slate-500 truncate">shift active</span>
            </div>
          </div>

          {/* Channels section */}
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
                2
              </span>
            </button>
            {/* Noise channels for realism */}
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

          {/* DMs section */}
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
              <span className="truncate text-xs">Priya Menon</span>
              <span className="ml-auto flex-shrink-0 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold leading-none">
                2
              </span>
            </button>
            {/* More DM contacts for realism */}
            {['Marcus Webb', 'VulnBot'].map((name) => (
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

          {/* Bottom quick actions */}
          <div className="px-2 pb-3 border-t border-slate-800 pt-2">
            <button className="w-full flex items-center gap-1.5 px-1.5 py-1 rounded text-xs text-slate-500 hover:text-slate-400 hover:bg-slate-800/50 transition-colors">
              <Bell size={11} />
              <span>Notifications</span>
            </button>
          </div>
        </div>

        {/* Message content area */}
        <div className="flex-1 flex flex-col min-w-0 bg-slate-950">
          {/* Channel header */}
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
                <span className="text-sm font-semibold text-slate-200">Priya Menon</span>
                <span className="text-xs text-slate-500 ml-1">Senior Security Analyst</span>
              </>
            )}
          </div>

          {/* Messages */}
          {activeChannel === 'soc-alerts' ? (
            <MessageThread messages={SOC_ALERTS_CHANNEL} />
          ) : (
            <MessageThread messages={PRIYA_DM} />
          )}

          {/* Reply bar (non-functional) */}
          <div className="flex-shrink-0 px-3 py-2 border-t border-slate-800">
            <div className="flex items-center gap-2 bg-slate-800/60 border border-slate-700 rounded-lg px-3 py-1.5">
              <span className="text-xs text-slate-500 flex-1">
                {activeChannel === 'soc-alerts' ? 'Message #soc-alerts' : 'Message Priya Menon'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main content: tool grid ───────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-6 py-5 max-w-4xl">
          {/* Shift header */}
          <div className="mb-5">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle size={14} className="text-red-400" />
              <span className="text-xs font-semibold text-red-400 uppercase tracking-wider">
                Active Incident
              </span>
            </div>
            <h1 className="text-lg font-bold text-slate-100">
              Tuesday Morning Shift — Log4Shell Triage
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Overnight scanner detected CVE-2021-44228 on 7 assets. Priya has assigned you the
              triage. Use the tools below to investigate and file your risk register.
            </p>
          </div>

          {/* Open ticket callout */}
          <div className="mb-5 bg-slate-900 border border-red-500/30 rounded-lg px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-slate-200">SEC-5012</span>
                  <span className="bg-red-500/15 text-red-400 border border-red-500/40 rounded px-1.5 py-0.5 text-xs font-bold">
                    P1
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Triage Log4Shell findings · 7 Critical findings pending review
                </div>
              </div>
            </div>
            <ChevronRight size={16} className="text-slate-500" />
          </div>

          {/* Tool tiles */}
          <div className="mb-3">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Workspace Tools
            </div>
            <div className="grid grid-cols-2 gap-3">
              {TOOL_TILES.map((tile) => (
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

          {/* Shift instructions */}
          <div className="mt-5 bg-slate-900 border border-slate-800 rounded-lg p-4">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Shift Brief
            </div>
            <ol className="space-y-2 text-sm text-slate-400">
              {[
                'Open the Vulnerability Dashboard to see the 7 Log4Shell findings.',
                'For each finding, investigate the asset in the CMDB to understand its business context.',
                'Check the SIEM for any active exploitation evidence.',
                "Use the AI Copilot to reason through your findings — it won't give you the answers, but it will help you think.",
                'File your risk register with a rating and justification for each asset.',
              ].map((step, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs text-slate-400 font-mono">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}
