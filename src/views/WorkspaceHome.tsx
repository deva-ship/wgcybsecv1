import { useState } from 'react'
import { Hash, MessageSquare, Bot, AlertTriangle, Bell, ArrowLeft, ChevronRight } from 'lucide-react'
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
  const [slackOpen, setSlackOpen] = useState(false)

  const handleToolClick = (tileId: string) => {
    if (tileId === 'vuln-dashboard') navigate({ view: 'vuln-dashboard' })
    else if (tileId === 'siem') navigate({ view: 'siem' })
    else if (tileId === 'cmdb') navigate({ view: 'cmdb' })
    else if (tileId === 'identity') navigate({ view: 'identity' })
    else if (tileId === 'tickets') window.open('https://www.notion.so/34236dff84f1809b9178da4980054a3a?v=34236dff84f1802b9ebb000cbe58f058', '_blank')
  }

  const slackMessageCount = SOC_ALERTS_CHANNEL.length + PRIYA_DM.length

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
                  2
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
                <span className="truncate text-xs">Priya Menon</span>
                <span className="ml-auto flex-shrink-0 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold leading-none">
                  2
                </span>
              </button>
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
                  <span className="text-sm font-semibold text-slate-200">Priya Menon</span>
                  <span className="text-xs text-slate-500 ml-1">Senior Security Analyst</span>
                </>
              )}
            </div>

            {activeChannel === 'soc-alerts' ? (
              <MessageThread messages={SOC_ALERTS_CHANNEL} />
            ) : (
              <MessageThread messages={PRIYA_DM} />
            )}

            <div className="flex-shrink-0 px-3 py-2 border-t border-slate-800">
              <div className="flex items-center gap-2 bg-slate-800/60 border border-slate-700 rounded-lg px-3 py-1.5">
                <span className="text-xs text-slate-500 flex-1">
                  {activeChannel === 'soc-alerts' ? 'Message #soc-alerts' : 'Message Priya Menon'}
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
        <div className="mb-4">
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

        {/* Shift Brief */}
        <div className="mb-5 bg-slate-900 border border-slate-800 rounded-lg p-4">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Shift Brief
          </div>
          <ol className="space-y-2 text-sm">
            {[
              {
                lead: 'Check Slack.',
                body: ' Priya has assigned you a triage task this morning. Read her DM and the VulnBot alert in #soc-alerts to understand what\'s going on.',
              },
              {
                lead: 'Open ticket SEC-5012.',
                body: ' Read the formal assignment, note the priority and due time. This is where your work will be tracked.',
              },
              {
                lead: 'Review the 7 findings in the Vulnerability Dashboard.',
                body: ' The scanner has rated all 7 as Critical 10. Don\'t take that at face value — your job is to figure out which ones are actually critical.',
              },
              {
                lead: 'For each finding, pivot to the asset in the CMDB.',
                body: ' Read the business function, check the network exposure, review the change history. This context is what tells you the real risk — not the scanner score.',
              },
              {
                lead: 'Check the SIEM for active exploitation.',
                body: ' Are any of these assets being attacked right now? If so, that changes the urgency.',
              },
              {
                lead: 'File your risk register and close the ticket.',
                body: ' One entry per asset, with your rating and your reasoning.',
                note: ' The AI Copilot is available throughout — use it to think out loud, not to get answers.',
              },
            ].map((step, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs text-slate-400 font-mono">
                  {i + 1}
                </span>
                <span className="text-slate-400">
                  <span className="font-semibold text-slate-100">{step.lead}</span>
                  {step.body}
                  {step.note && (
                    <span className="italic text-slate-500">{step.note}</span>
                  )}
                </span>
              </li>
            ))}
          </ol>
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
              description="Team messages from Priya and automated scanner alerts"
              icon="MessageSquare"
              badge={{ count: slackMessageCount, label: 'Messages', color: 'orange' }}
              onClick={() => setSlackOpen(true)}
            />
            {/* Security tool tiles */}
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

      </div>
    </div>
  )
}
