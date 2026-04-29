import type { Task, ChatMessage, CopilotMessage, SkillEntry, ViewState, Finding } from '../types'

export type ScenarioId = 'log4shell' | 'identity'
export type SiemLayout = 'http-log' | 'identity-log'

// ─── Home ─────────────────────────────────────────────────────────────────

export interface ShiftBriefStep {
  lead: string
  body: string
  note?: string
  tooltip?: string
}

export interface ToolTileConfig {
  id: string
  name: string
  description: string
  icon: 'Shield' | 'Terminal' | 'Database' | 'Key' | 'Ticket' | 'MessageSquare'
  badge: { count: number; label: string; color: 'blue' | 'red' | 'orange' } | null
}

export interface HomeConfig {
  incidentBannerLabel: string
  heading: string
  subheading: string
  shiftBriefSteps: ShiftBriefStep[]
  ticketsUrl: string
  toolTiles: ToolTileConfig[]
}

// ─── SIEM ─────────────────────────────────────────────────────────────────

export interface SiemColumn {
  key: string
  label: string
  mono?: boolean
  width?: string
}

export interface SiemSavedSearch {
  label: string
  rule: string | null
  active: boolean
  queryFragment?: string | null
}

export interface SiemDetectionRule {
  id: string
  desc: string
  matches: number
  status: 'firing' | 'active'
}

export interface SiemQueryToken {
  color: 'cyan' | 'pink' | 'slate' | 'orange' | 'emerald'
  text: string
}

export interface SiemHistogramBar {
  label: string
  events: number
  isAttack: boolean
}

export interface SiemAlertBanner {
  ruleId: string
  summary: string
  detail: string
  extendedDetail?: string
  linkLabel: string
  linkTarget: ViewState
}

export interface SiemEventDetailSection {
  title: string
  rows?: Array<[string, string]>
  items?: string[]
}

export interface SiemEventDetail {
  actor: string
  sourceIp: string
  ipTag?: string
  device: string
  userAgent?: string
  extraDetails?: Array<[string, string]>
  sections: SiemEventDetailSection[]
}

export interface SiemEventRow {
  id: string
  timestamp: string
  ruleMatched: string | null
  action: 'ALERT' | 'PASS'
  severity: 'critical' | 'high' | 'info'
  fields: Record<string, string>
  detail?: SiemEventDetail
}

export interface SiemSessionWindow {
  start: string
  end: string
  durationMinutes: number
}

export interface SiemConfig {
  layout: SiemLayout
  sidebarTitle: string
  sidebarSubtitle: string
  columns: SiemColumn[]
  savedSearches: SiemSavedSearch[]
  detectionRules: SiemDetectionRule[]
  queryBarTokens: SiemQueryToken[]
  alertBanner?: SiemAlertBanner
  histogramLabel: string
  histogramBars: SiemHistogramBar[]
  events: SiemEventRow[]
  sessionWindow?: SiemSessionWindow
}

// ─── Vuln Dashboard ───────────────────────────────────────────────────────

export interface VulnDashboardAlertBanner {
  batchId: string
  summary: string
  timestamp: string
  critical: number
  high: number
}

export interface VulnDashboardConfig {
  toolbarHeadline: string
  alertBanner: VulnDashboardAlertBanner | null
  lastScanTimestamp: string
}

// ─── CMDB additions ───────────────────────────────────────────────────────

export interface CmdbAddition {
  id: string
  name: string
  type: string
  environment: string
  tier: 1 | 2 | 3 | 4
  owner: string
  exposure: 'Public' | 'Internal' | 'Restricted' | 'Cloud-only' | 'Isolated'
  lastUpdated: string
  hasFindings: boolean
  cloud: 'AWS' | 'Azure' | 'GCP' | null
}

// ─── Identity focus (Sofia) ───────────────────────────────────────────────

export interface LoginEntry {
  id: string
  timestamp: string
  ipAddress: string
  location: string
  userAgent: string
  mfaChallenged: 'yes' | 'no' | 'na'
  status: 'success' | 'failure'
  isFlagged: boolean
  flagReason?: string
  threatTags?: string[]
  note?: string
}

export interface SaasAppEntry {
  id: string
  name: string
  category: string
  lastAccessed: string
  sensitivityTier: 1 | 2 | 3 | 4
  accessedDuringSession: boolean
  // When accessedDuringSession is true, these describe the specific action
  // and its timestamp inside the anomalous session (drives the compact
  // session cards rendered inside the Anomalous Session block).
  sessionTimestamp?: string
  sessionAction?: string
}

export interface AnomalousSession {
  date: string
  startTimestamp: string
  endTimestamp: string
  durationMinutes: number
}

export interface ActivitySummary {
  totalLogins30d: number
  typicalPattern: string
  anomalyCount: number
  appsLast24h: number
  lastPasswordChange: string
}

export interface UserProfile {
  userId: string
  displayName: string
  initials: string
  email: string
  title: string
  department: string
  manager: string
  office: string
  joinedDate: string
  mfaEnrolled: boolean
  privilegeLevel: string
  status: 'Active' | 'Suspended' | 'Disabled'
  loginHistory: LoginEntry[]
  saasApps: SaasAppEntry[]
  activitySummary: ActivitySummary
  anomalousSession?: AnomalousSession
}

// ─── Incident report (identity scenario only) ────────────────────────────

export interface IncidentReportFieldLabels {
  affectedAsset: string
  incidentSummary: string
  confidence: string
  inherentRisk: string
  findings: string
  rootCause: string
  containment: string
}

export interface IncidentReportPrefill {
  affectedAsset: string
  incidentSummaryWhat: string
  incidentSummaryAccessed: string
  incidentSummaryImpact: string
  confidence: string
  inherentRisk: string
  findings: string
  rootCause: string
  containment: string
}

export interface IncidentReportConfig {
  pageTitle: string
  ticketId: string
  instructions: string
  assetOptions: Array<{ id: string; label: string }>
  fieldLabels: IncidentReportFieldLabels
  prefill: IncidentReportPrefill
}

// ─── Kanban tickets ───────────────────────────────────────────────────────

export type TicketStatus = 'backlog' | 'todo' | 'in-progress' | 'done'
export type TicketPriority = 'P1' | 'P2' | 'P3' | 'P4'

export interface TeamMember {
  id: string
  name: string
  title: string
  initials: string
  avatarColor: 'cyan' | 'purple' | 'emerald' | 'amber' | 'rose' | 'slate'
}

export interface Ticket {
  id: string
  title: string
  description: string
  priority: TicketPriority
  status: TicketStatus
  assigneeId: string
  reporter: string
  created: string
  due: string
  labels: string[]
  /** Highlight this ticket as the active investigation (red left border + INVESTIGATE pill). */
  isActive?: boolean
}

// ─── Shift summary ────────────────────────────────────────────────────────

export interface ShiftSummaryDimension {
  name: string
  score: number
  max: number
  feedback: string
  accent: 'emerald' | 'cyan' | 'amber' | 'red' | 'slate' | 'blue'
}

export interface ShiftSummaryConfig {
  totalScore: number
  totalMax: number
  ratingLabel: string
  dimensions: ShiftSummaryDimension[]
  quantumLeap: { title: string; description: string }
  skillMap: SkillEntry[]
  nextShiftPreview: string
}

// ─── ScenarioPack envelope ────────────────────────────────────────────────

export interface ScenarioPack {
  scenarioId: ScenarioId
  task: Task
  copilotContextLabel: string
  copilotMessages: CopilotMessage[]
  /** Full system prompt for the live Copilot. Presence of this field enables live chat. */
  copilotSystemPrompt?: string
  /** Suggested prompt chips rendered under the input to guide demo flow. */
  copilotSuggestedPrompts?: string[]
  slack: {
    socAlertsChannel: ChatMessage[]
    priyaDm: ChatMessage[]
  }
  home: HomeConfig
  siem: SiemConfig
  cmdbAdditions: CmdbAddition[]
  findings?: Finding[]
  vulnDashboard?: VulnDashboardConfig
  userFocus?: UserProfile
  incidentReport?: IncidentReportConfig
  shiftSummary: ShiftSummaryConfig
  currentUser: TeamMember
  teammates: TeamMember[]
  tickets: Ticket[]
}
