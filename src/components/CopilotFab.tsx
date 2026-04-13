import { Bot, X, Minus, Send } from 'lucide-react'
import { COPILOT_MESSAGES } from '../data'
import type { CopilotMessage } from '../types'

interface Props {
  open: boolean
  onToggle: () => void
}

function MessageBubble({ msg }: { msg: CopilotMessage }) {
  const isUser = msg.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      {!isUser && (
        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-pink-500/20 border border-pink-500/40 flex items-center justify-center mr-2 mt-0.5">
          <Bot size={12} className="text-pink-400" />
        </div>
      )}
      <div
        className={`max-w-[85%] rounded-lg px-3 py-2 text-sm leading-relaxed ${
          isUser
            ? 'bg-cyan-500/15 border border-cyan-500/30 text-slate-200'
            : 'bg-slate-800 border border-slate-700 text-slate-300'
        }`}
        style={{ whiteSpace: 'pre-line' }}
      >
        {/* Render markdown bold simply by splitting on ** */}
        {renderContent(msg.content)}
      </div>
    </div>
  )
}

function renderContent(content: string) {
  // Split by **bold** patterns and render
  const parts = content.split(/(\*\*[^*]+\*\*)/)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="text-slate-100 font-semibold">
          {part.slice(2, -2)}
        </strong>
      )
    }
    return <span key={i}>{part}</span>
  })
}

export default function CopilotFab({ open, onToggle }: Props) {
  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={onToggle}
          className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-pink-500 hover:bg-pink-400 shadow-lg shadow-pink-500/30 flex items-center justify-center transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:ring-offset-2 focus:ring-offset-slate-950"
          style={{ animation: 'copilot-pulse 3s ease-in-out infinite' }}
          title="AI Copilot"
        >
          <Bot size={20} className="text-white" />
        </button>
      )}

      {/* Slide-in panel */}
      <div
        className={`fixed top-0 right-0 bottom-0 z-50 w-[380px] bg-slate-900 border-l border-slate-800 flex flex-col shadow-2xl transition-transform duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Panel header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800 flex-shrink-0">
          <div className="w-7 h-7 rounded-full bg-pink-500/20 border border-pink-500/40 flex items-center justify-center">
            <Bot size={14} className="text-pink-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-slate-200">AI Copilot</div>
            <div className="text-xs text-slate-500">Powered by Wayground · Ask me anything</div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={onToggle}
              className="w-7 h-7 rounded flex items-center justify-center text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
              title="Minimize"
            >
              <Minus size={14} />
            </button>
            <button
              onClick={onToggle}
              className="w-7 h-7 rounded flex items-center justify-center text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
              title="Close"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Context badge */}
        <div className="px-4 py-2 border-b border-slate-800 flex-shrink-0">
          <span className="text-xs text-slate-500">
            Context:{' '}
            <span className="font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
              SEC-5012 · Log4Shell triage
            </span>
          </span>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {COPILOT_MESSAGES.map((msg) => (
            <MessageBubble key={msg.id} msg={msg} />
          ))}
        </div>

        {/* Input */}
        <div className="px-4 py-3 border-t border-slate-800 flex-shrink-0">
          <div className="flex items-end gap-2">
            <textarea
              placeholder="Ask about this finding, asset, or risk…"
              rows={2}
              className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 resize-none"
              readOnly
            />
            <button className="flex-shrink-0 w-8 h-8 rounded-lg bg-pink-500 hover:bg-pink-400 flex items-center justify-center transition-colors">
              <Send size={14} className="text-white" />
            </button>
          </div>
          <p className="text-xs text-slate-600 mt-1.5">
            Demo mode — responses are pre-loaded for this scenario.
          </p>
        </div>
      </div>

      {/* Backdrop when open */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/20"
          onClick={onToggle}
        />
      )}

      <style>{`
        @keyframes copilot-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(236, 72, 153, 0.4), 0 4px 14px rgba(236, 72, 153, 0.3); }
          50% { box-shadow: 0 0 0 8px rgba(236, 72, 153, 0), 0 4px 14px rgba(236, 72, 153, 0.3); }
        }
      `}</style>
    </>
  )
}
