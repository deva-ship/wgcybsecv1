import Portkey from 'portkey-ai'
import type { ScenarioPack } from '../scenarios/types'
import type { ViewState, CopilotMessage } from '../types'

const API_KEY = import.meta.env.VITE_PORTKEY_API_KEY as string | undefined
const MODEL =
  (import.meta.env.VITE_PORTKEY_MODEL as string | undefined) ??
  '@content-rnd-gem-565e6c/gemini-3-flash-preview'

export function isCopilotLive(scenario: ScenarioPack): boolean {
  return Boolean(API_KEY && scenario.copilotSystemPrompt)
}

const client = API_KEY
  ? new Portkey({ apiKey: API_KEY, dangerouslyAllowBrowser: true })
  : null

function describeView(vs: ViewState): string {
  switch (vs.view) {
    case 'home':
      return 'Workspace home — they can still see the shift brief and tool tiles.'
    case 'identity':
      return 'Identity Console — browsing users. Sofia Carvalho is pinned at the top with an INVESTIGATE pill.'
    case 'user-detail':
      return `User profile for "${vs.userId}" — login history, MFA status, and 14 SaaS apps are visible. The 02:47 Lisbon row is flagged red.`
    case 'siem':
      return 'SIEM — the Sofia Carvalho saved search is loaded. 15 attack-chain events and 8 baseline events are in the table; three detection rules are firing in the sidebar.'
    case 'cmdb':
      return 'CMDB asset inventory — the Sofia-relevant SaaS rows (salesforce-prod-meridian, notion-marketing-workspace, gworkspace-meridian-com, okta-meridian-prod) are visible.'
    case 'incident-report':
      return 'Incident Report form for SEC-5024 — several fields are pre-drafted in the emerald "pre-filled" style. They are deciding what to submit.'
    case 'shift-summary':
      return 'Shift summary screen — the investigation is complete and they can see their scoring and the "Quantum Leap" callout.'
    case 'vuln-dashboard':
      return 'Vulnerability Dashboard — note: this is unrelated to the Sofia investigation.'
    case 'finding-detail':
      return `Finding detail for ${vs.findingId} — unrelated to the Sofia investigation.`
    case 'asset-detail':
      return `Asset detail for ${vs.assetId} — unrelated to the Sofia investigation.`
    case 'risk-register':
      return 'Risk Register — unrelated to the Sofia investigation.'
    default:
      return 'Unknown view.'
  }
}

function buildSystemPrompt(scenario: ScenarioPack, viewState: ViewState): string {
  const base = scenario.copilotSystemPrompt ?? ''
  return `${base}\n\n## Current context\n\nThe student is currently on: ${describeView(viewState)}`
}

export interface ApiMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

function toApiMessages(
  scenario: ScenarioPack,
  viewState: ViewState,
  history: CopilotMessage[],
  userInput: string,
): ApiMessage[] {
  const system: ApiMessage = { role: 'system', content: buildSystemPrompt(scenario, viewState) }
  // Cap history to last 12 turns to control token usage. The seeded opening
  // messages count toward this and naturally roll off after a few live turns.
  const recent = history.slice(-12)
  const turns: ApiMessage[] = recent.map((m) => ({ role: m.role, content: m.content }))
  return [system, ...turns, { role: 'user', content: userInput }]
}

export async function* streamCopilotResponse(
  scenario: ScenarioPack,
  viewState: ViewState,
  history: CopilotMessage[],
  userInput: string,
): AsyncGenerator<string> {
  if (!client) {
    throw new Error('Copilot not configured (missing VITE_PORTKEY_API_KEY)')
  }

  const messages = toApiMessages(scenario, viewState, history, userInput)

  const stream = (await client.chat.completions.create({
    // Portkey SDK's typed surface is narrow; cast for streaming.
    messages: messages as unknown as never,
    model: MODEL,
    stream: true,
    max_tokens: 600,
  } as never)) as unknown as AsyncIterable<unknown>

  for await (const chunk of stream) {
    const delta = (chunk as { choices?: Array<{ delta?: { content?: string } }> })?.choices?.[0]
      ?.delta?.content
    if (delta) yield delta
  }
}
