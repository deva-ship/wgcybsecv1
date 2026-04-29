export type Severity = 'Critical' | 'High' | 'Medium' | 'Low' | 'Info'
export type TrueRisk = 'Critical' | 'High' | 'Medium' | 'Low'
export type BusinessTier = 1 | 2 | 3 | 4

export interface ThreatIntel {
  attempts: number
  timeframe: string
  sources: string[]
  lastSeen: string
  indicators: string[]
}

export interface Finding {
  id: string
  cveId: string
  name: string
  assetId: string
  scannerSeverity: Severity
  scannerScore: number
  trueRisk: TrueRisk
  exposure: 'Internet-Facing' | 'Internal'
  exploitAvailable: boolean
  jndiEnabled: boolean
  firstDetected: string
  mitigationsDetected: string | null
  threatIntel: ThreatIntel | null
  cvssVector: string
  description: string
  affectedVersions: string
  remediationOptions: string[]
}

export interface SoftwareEntry {
  name: string
  version: string
  vendor: string
}

export type ChangeType = 'security' | 'config' | 'network' | 'patch' | 'deploy'

export interface ChangeEntry {
  date: string
  author: string
  change: string
  type: ChangeType
  highlight?: boolean
}

export interface Asset {
  id: string
  name: string
  type: string
  ownerTeam: string
  ownerLead: string
  networkSegment: string
  dataClassification: string
  internetFacing: boolean
  outboundInternet: boolean
  businessCriticalityTier: BusinessTier
  businessFunction: string
  softwareInventory: SoftwareEntry[]
  changeHistory: ChangeEntry[]
}

export interface ChatMessage {
  id: string
  sender: string
  senderRole?: string
  timestamp: string
  content: string
  isBot?: boolean
}

export type CopilotRole = 'user' | 'assistant'

export interface CopilotMessage {
  id: string
  role: CopilotRole
  content: string
}

export interface SkillEntry {
  name: string
  before: number
  after: number
  max: number
}

export interface Task {
  id: string
  title: string
  priority: 'P1' | 'P2' | 'P3'
  dueTime: string
  assetsReviewed: number
  totalAssets: number
  progressLabel?: string
}

export type SiemSeverity = 'critical' | 'high' | 'info'

export interface SiemEvent {
  id: string
  timestamp: string
  sourceIp: string
  sourceLabel?: string
  method: string
  uri: string
  payload: string
  severity: SiemSeverity
  ruleMatched: string | null
  action: 'ALERT' | 'PASS'
}

export type InvestigationStep =
  | 'slack'
  | 'sofia-session'
  | 'mail-forwarding'
  | 'bulk-export'

export type ViewState =
  | { view: 'home' }
  | { view: 'vuln-dashboard' }
  | { view: 'finding-detail'; findingId: string }
  | { view: 'asset-detail'; assetId: string; fromFindingId: string | null }
  | { view: 'risk-register' }
  | { view: 'shift-summary' }
  | { view: 'siem' }
  | { view: 'cmdb' }
  | { view: 'identity' }
  | { view: 'user-detail'; userId: string }
  | { view: 'incident-report' }
  | { view: 'kanban' }
