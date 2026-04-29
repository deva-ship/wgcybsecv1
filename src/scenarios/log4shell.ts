import {
  TASK,
  SOC_ALERTS_CHANNEL,
  PRIYA_DM,
  COPILOT_MESSAGES,
  SIEM_LOGS,
  SKILL_MAP,
} from '../data'
import type { ScenarioPack, SiemEventRow, SiemHistogramBar, Ticket } from './types'
import { CURRENT_USER, TEAMMATES, NOISE_TICKETS } from './tickets'

// Map existing Log4Shell SIEM_LOGS into the scenario-agnostic SiemEventRow shape.
const log4shellEvents: SiemEventRow[] = SIEM_LOGS.map((e) => ({
  id: e.id,
  timestamp: e.timestamp,
  ruleMatched: e.ruleMatched,
  action: e.action,
  severity: e.severity,
  fields: {
    sourceIp: e.sourceLabel ? `${e.sourceIp} (${e.sourceLabel})` : e.sourceIp,
    method: e.method,
    uri: e.uri,
    payload: e.payload,
  },
}))

// Recreated from SiemView's local HISTOGRAM_HOURS so scenarios/log4shell.ts is
// self-contained without touching the view.
const log4shellHistogram: SiemHistogramBar[] = [
  { label: '07', events: 14, isAttack: false },
  { label: '08', events: 22, isAttack: false },
  { label: '09', events: 31, isAttack: false },
  { label: '10', events: 28, isAttack: false },
  { label: '11', events: 33, isAttack: false },
  { label: '12', events: 24, isAttack: false },
  { label: '13', events: 19, isAttack: false },
  { label: '14', events: 26, isAttack: false },
  { label: '15', events: 30, isAttack: false },
  { label: '16', events: 38, isAttack: false },
  { label: '17', events: 29, isAttack: false },
  { label: '18', events: 18, isAttack: false },
  { label: '19', events: 15, isAttack: false },
  { label: '20', events: 12, isAttack: false },
  { label: '21', events: 10, isAttack: false },
  { label: '22', events: 9, isAttack: false },
  { label: '23', events: 287, isAttack: true },
  { label: '00', events: 392, isAttack: true },
  { label: '01', events: 361, isAttack: true },
  { label: '02', events: 445, isAttack: true },
  { label: '03', events: 418, isAttack: true },
  { label: '04', events: 289, isAttack: true },
  { label: '05', events: 24, isAttack: false },
  { label: '06', events: 11, isAttack: false },
]

const log4shellActiveTicket: Ticket = {
  id: 'SEC-5012',
  title: 'Log4Shell triage: 7 assets flagged Critical',
  description:
    'Overnight scanner flagged 7 internal assets as Critical 10 for CVE-2021-44228 (Log4Shell). Review each finding in context, determine true risk, and file a risk register entry per asset before end of shift.',
  priority: 'P2',
  status: 'in-progress',
  assigneeId: CURRENT_USER.id,
  reporter: 'VulnBot',
  created: '2026-04-15',
  due: '2026-04-15',
  labels: ['log4shell', 'triage', 'vuln'],
  isActive: true,
}

const log4shellTickets: Ticket[] = [log4shellActiveTicket, ...NOISE_TICKETS]

export const log4shellPack: ScenarioPack = {
  scenarioId: 'log4shell',
  task: TASK,
  copilotContextLabel: 'SEC-5012 · Log4Shell triage',
  copilotMessages: COPILOT_MESSAGES,
  slack: {
    socAlertsChannel: SOC_ALERTS_CHANNEL,
    priyaDm: PRIYA_DM,
  },
  home: {
    incidentBannerLabel: 'Active Incident',
    heading: 'Tuesday Morning Shift — Log4Shell Triage',
    subheading:
      'Overnight scanner detected CVE-2021-44228 on 7 assets. Priya has assigned you the triage. Use the tools below to investigate and file your risk register.',
    shiftBriefSteps: [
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
    ],
    ticketsUrl:
      'https://www.notion.so/34236dff84f1809b9178da4980054a3a?v=34236dff84f1802b9ebb000cbe58f058',
    toolTiles: [
      {
        id: 'tickets',
        name: 'Tickets',
        description: 'SEC-5012 — Triage Log4Shell findings',
        icon: 'Ticket',
        badge: { count: 1, label: 'Open', color: 'blue' },
      },
      {
        id: 'identity',
        name: 'Identity Console',
        description: 'Investigate users and accounts: logins, permissions, MFA status',
        icon: 'Key',
        badge: { count: 5, label: 'Stale', color: 'orange' },
      },
      {
        id: 'siem',
        name: 'SIEM / Log Search',
        description: 'Search activity logs to see what users and systems actually did',
        icon: 'Terminal',
        badge: { count: 12, label: 'Alerts', color: 'orange' },
      },
      {
        id: 'vuln-dashboard',
        name: 'Vulnerability Dashboard',
        description: "See known software weaknesses found across Meridian's systems",
        icon: 'Shield',
        badge: { count: 7, label: 'Critical', color: 'red' },
      },
      {
        id: 'cmdb',
        name: 'Asset Inventory (CMDB)',
        description: 'Look up any system: owner, purpose, and data it holds',
        icon: 'Database',
        badge: null,
      },
    ],
  },
  siem: {
    layout: 'http-log',
    sidebarTitle: 'SIEM',
    sidebarSubtitle: 'core-banking-txn-svc',
    columns: [
      { key: 'timestamp', label: 'TIMESTAMP', mono: true, width: '170px' },
      { key: 'rule', label: 'RULE', mono: true, width: '150px' },
      { key: 'sourceIp', label: 'SOURCE IP', mono: true, width: '210px' },
      { key: 'method', label: 'METHOD', mono: true, width: '70px' },
      { key: 'uri', label: 'ENDPOINT', mono: true, width: '180px' },
      { key: 'payload', label: 'PAYLOAD', mono: true },
      { key: 'action', label: 'ACTION', width: '90px' },
    ],
    savedSearches: [
      { label: 'Log4Shell Active', rule: 'LOG4J-JNDI-001', active: true },
      { label: 'Auth Anomalies', rule: 'AUTH-BRUTE-001', active: false },
      { label: 'High-Freq Failed Auth', rule: null, active: false },
      { label: 'C2 Outbound Attempts', rule: 'C2-BEACON-001', active: false },
      { label: 'Suspicious IAM Activity', rule: null, active: false },
      { label: 'Cross-Account Role Assumptions', rule: null, active: false },
      { label: 'S3 Bucket Policy Changes', rule: null, active: false },
    ],
    detectionRules: [
      { id: 'LOG4J-JNDI-001', desc: 'JNDI lookup in request', matches: 12, status: 'firing' },
      { id: 'AUTH-BRUTE-001', desc: 'Brute-force login attempts', matches: 0, status: 'active' },
      { id: 'C2-BEACON-001', desc: 'Command-and-control beacon pattern', matches: 0, status: 'active' },
      { id: 'RECON-SCAN-001', desc: 'Reconnaissance port sweep', matches: 0, status: 'active' },
    ],
    queryBarTokens: [
      { color: 'cyan', text: 'index' },
      { color: 'slate', text: '=prod ' },
      { color: 'cyan', text: 'source' },
      { color: 'slate', text: '=' },
      { color: 'orange', text: '"core-banking-txn-svc"' },
      { color: 'slate', text: ' ' },
      { color: 'cyan', text: 'earliest' },
      { color: 'slate', text: '=-24h | ' },
      { color: 'pink', text: 'search' },
      { color: 'slate', text: ' ' },
      { color: 'orange', text: '"${jndi"' },
    ],
    alertBanner: {
      ruleId: 'LOG4J-JNDI-001',
      summary: 'Detection rule firing: JNDI lookup attempts against core-banking-txn-svc',
      detail:
        'Attack window: 23:48–06:14 UTC · 12 distinct alerts · 4 distinct source IPs · ThreatConnect correlated (high confidence)',
      linkLabel: 'View finding',
      linkTarget: { view: 'finding-detail', findingId: 'finding-core-banking' },
    },
    histogramLabel: 'Event Count — Last 24h',
    histogramBars: log4shellHistogram,
    events: log4shellEvents,
  },
  cmdbAdditions: [],
  // userFocus and incidentReport intentionally undefined for Log4Shell.
  shiftSummary: {
    totalScore: 84,
    totalMax: 100,
    ratingLabel: 'Strong shift',
    dimensions: [
      {
        name: 'Risk Reasoning',
        score: 27,
        max: 30,
        accent: 'emerald',
        feedback:
          'Correctly downgraded marketing-microsite and legacy-reporting-server from Critical to Low by reasoning about the exploit chain instead of trusting the scanner score.',
      },
      {
        name: 'Business Context',
        score: 22,
        max: 25,
        accent: 'cyan',
        feedback:
          'Read the CMDB change history for each asset and cited the specific control (CHG-3847, FW-FINRPT) that reduced real risk.',
      },
      {
        name: 'SIEM Correlation',
        score: 18,
        max: 25,
        accent: 'amber',
        feedback:
          'Flagged the 12 live exploitation attempts against core-banking-txn-svc. Could have pivoted sooner to the SIEM before rating the other findings.',
      },
      {
        name: 'AI Collaboration',
        score: 17,
        max: 20,
        accent: 'cyan',
        feedback:
          'Used the Copilot to reason through the JNDI exploit chain instead of asking it for an answer. That\'s the right pattern.',
      },
    ],
    quantumLeap: {
      title: 'Quantum Leap',
      description:
        'You stopped trusting raw scanner scores and started reasoning about real business risk. Two findings the scanner rated Critical 10 — marketing-microsite and legacy-reporting-server — were actually Low once you read the mitigations and network context. That\'s the difference between a junior analyst and a trained one.',
    },
    skillMap: SKILL_MAP,
    nextShiftPreview:
      'Tomorrow: a cloud identity anomaly alert lands at 06:14. One user, one odd login. Deceptively small.',
  },
  currentUser: CURRENT_USER,
  teammates: TEAMMATES,
  tickets: log4shellTickets,
}
