import { useEffect, useRef, useState } from 'react'
import { Bot, X, Minus, Send, Sparkles } from 'lucide-react'
import { activeScenario } from '../scenarios'
import { isCopilotLive, streamCopilotResponse } from '../lib/copilot'
import type { CopilotMessage, ViewState } from '../types'

interface Props {
  open: boolean
  onToggle: () => void
  viewState: ViewState
}

function MessageBubble({ msg, streaming }: { msg: CopilotMessage; streaming?: boolean }) {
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
        {renderContent(msg.content)}
        {streaming && <span className="inline-block w-1.5 h-3.5 ml-0.5 bg-pink-400 align-middle animate-pulse" />}
      </div>
    </div>
  )
}

function renderContent(content: string) {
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

function TypingDots() {
  return (
    <div className="flex items-center gap-1 leading-none">
      <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '0ms' }} />
      <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '120ms' }} />
      <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '240ms' }} />
    </div>
  )
}

export default function CopilotFab({ open, onToggle, viewState }: Props) {
  const scenario = activeScenario()
  const live = isCopilotLive(scenario)

  const [messages, setMessages] = useState<CopilotMessage[]>(scenario.copilotMessages)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [streaming, setStreaming] = useState('')
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement | null>(null)

  // Scroll to bottom when new content arrives.
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, streaming, busy, open])

  async function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed || busy) return

    const userMsg: CopilotMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    }
    const nextHistory = [...messages, userMsg]
    setMessages(nextHistory)
    setInput('')
    setBusy(true)
    setStreaming('')
    setError(null)

    let accumulated = ''
    try {
      for await (const chunk of streamCopilotResponse(scenario, viewState, messages, trimmed)) {
        accumulated += chunk
        setStreaming(accumulated)
      }
      const assistantMsg: CopilotMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: accumulated || '(no response)',
      }
      setMessages([...nextHistory, assistantMsg])
      setStreaming('')
    } catch (err) {
      const fallback: CopilotMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content:
          "I'm having trouble reaching the model right now. While we sort that out — what have you checked so far, and what feels off to you about it?",
      }
      setMessages([...nextHistory, fallback])
      setStreaming('')
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setBusy(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send(input)
    }
  }

  const chips = scenario.copilotSuggestedPrompts ?? []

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
        className={`fixed top-0 right-0 bottom-0 z-50 w-[32vw] min-w-[440px] max-w-[600px] bg-slate-900 border-l border-slate-800 flex flex-col shadow-2xl transition-transform duration-300 ${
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
              {scenario.copilotContextLabel}
            </span>
          </span>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} msg={msg} />
          ))}
          {streaming && (
            <MessageBubble
              msg={{ id: 'streaming', role: 'assistant', content: streaming }}
              streaming
            />
          )}
          {busy && !streaming && (
            <div className="flex items-center justify-start mb-3">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-pink-500/20 border border-pink-500/40 flex items-center justify-center mr-2">
                <Bot size={12} className="text-pink-400" />
              </div>
              <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 flex items-center">
                <TypingDots />
              </div>
            </div>
          )}
          {error && (
            <div className="text-xs text-red-400/80 mt-2 px-2">
              Copilot error: {error}
            </div>
          )}
        </div>

        {/* Suggested prompts (live scenarios only) */}
        {live && chips.length > 0 && (
          <div className="px-4 pt-2 pb-1 border-t border-slate-800 flex-shrink-0 flex flex-wrap gap-1.5">
            {chips.map((chip) => (
              <button
                key={chip}
                onClick={() => send(chip)}
                disabled={busy}
                className="group inline-flex items-center gap-1 text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-cyan-500/40 rounded-full px-2.5 py-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Sparkles size={10} className="text-cyan-400/70 group-hover:text-cyan-400" />
                {chip}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="px-4 py-3 border-t border-slate-800 flex-shrink-0">
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={live ? 'Ask about this investigation…' : 'Ask about this finding, asset, or risk…'}
              rows={2}
              disabled={!live || busy}
              className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 resize-none disabled:opacity-60 disabled:cursor-not-allowed"
              readOnly={!live}
            />
            <button
              onClick={() => send(input)}
              disabled={!live || busy || !input.trim()}
              className="flex-shrink-0 w-8 h-8 rounded-lg bg-pink-500 hover:bg-pink-400 flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              title="Send"
            >
              <Send size={14} className="text-white" />
            </button>
          </div>
          {!live && (
            <p className="text-xs text-slate-600 mt-1.5">
              Demo mode — responses are pre-loaded for this scenario.
            </p>
          )}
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
