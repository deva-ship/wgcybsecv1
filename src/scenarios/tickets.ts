import type { TeamMember, Ticket } from './types'

// ─── People ───────────────────────────────────────────────────────────────

export const CURRENT_USER: TeamMember = {
  id: 'u-jordan',
  name: 'Jordan Avery',
  title: 'Junior Security Analyst',
  initials: 'JA',
  avatarColor: 'cyan',
}

export const TEAMMATES: TeamMember[] = [
  {
    id: 'u-priya',
    name: 'Priya Menon',
    title: 'Senior Security Analyst',
    initials: 'PM',
    avatarColor: 'purple',
  },
  {
    id: 'u-marcus',
    name: 'Marcus Webb',
    title: 'SecOps Lead',
    initials: 'MW',
    avatarColor: 'amber',
  },
  {
    id: 'u-dana',
    name: 'Dana Okafor',
    title: 'IAM Engineer',
    initials: 'DO',
    avatarColor: 'emerald',
  },
  {
    id: 'u-rahul',
    name: 'Rahul Srinivasan',
    title: 'Threat Intel Analyst',
    initials: 'RS',
    avatarColor: 'rose',
  },
]

// ─── Noise tickets (shared across both scenarios) ─────────────────────────
// Every non-active ticket assigned to a teammate. The active ticket for each
// scenario is defined in that scenario's own pack file.

export const NOISE_TICKETS: Ticket[] = [
  {
    id: 'SEC-5015',
    title: 'Splunk forwarder OOM on app-server-12',
    description:
      'Forwarder crashed at 04:12 UTC and missed ~90 minutes of syslog. Restart succeeded but memory pressure is climbing again. Investigate whether the recent rsyslog config push is the cause.',
    priority: 'P3',
    status: 'backlog',
    assigneeId: 'u-marcus',
    reporter: 'PagerDuty',
    created: '2026-04-14',
    due: '2026-04-22',
    labels: ['infra', 'splunk'],
  },
  {
    id: 'SEC-5011',
    title: 'Cert renewal: api.meridian.com (14d)',
    description:
      'Wildcard cert on api.meridian.com expires in 14 days. Renew via ACM and verify ALB + CloudFront bindings before the cutover window.',
    priority: 'P3',
    status: 'backlog',
    assigneeId: 'u-dana',
    reporter: 'CertBot',
    created: '2026-04-13',
    due: '2026-04-26',
    labels: ['cert', 'pki'],
  },
  {
    id: 'SEC-5018',
    title: 'Update SOC runbook: Okta session revoke',
    description:
      'Runbook still references the old Okta admin console flow. Rewrite the step-by-step for the new Workflows-based session kill + refresh token revoke.',
    priority: 'P4',
    status: 'backlog',
    assigneeId: 'u-priya',
    reporter: 'Priya Menon',
    created: '2026-04-10',
    due: '2026-04-30',
    labels: ['runbook', 'docs'],
  },
  {
    id: 'SEC-5020',
    title: 'Review access request: contractor-jj-03',
    description:
      'New contractor needs read-only access to the finance BI workspace for a 30-day engagement. Verify scope with the hiring manager, set the expiry, and log in the access register.',
    priority: 'P3',
    status: 'todo',
    assigneeId: 'u-dana',
    reporter: 'access-request-bot',
    created: '2026-04-15',
    due: '2026-04-20',
    labels: ['access-review', 'iam'],
  },
  {
    id: 'SEC-5013',
    title: 'DLP alert: HR shared doc externally',
    description:
      'DLP caught a shared Drive link with "employee_salaries_draft" in the filename going to a personal Gmail. Confirm intent with HR, revoke link if unsanctioned, document outcome.',
    priority: 'P2',
    status: 'todo',
    assigneeId: 'u-priya',
    reporter: 'DLP-Gateway',
    created: '2026-04-15',
    due: '2026-04-16',
    labels: ['dlp', 'data-leak'],
  },
  {
    id: 'SEC-5014',
    title: 'Unusual egress from dev-sandbox-04',
    description:
      'Sustained 40 MB/s outbound to an unfamiliar AWS IP range over a 20-minute window yesterday. Looks benign (CloudWatch export job) but worth confirming with the owning team.',
    priority: 'P3',
    status: 'todo',
    assigneeId: 'u-marcus',
    reporter: 'NetFlow-Alert',
    created: '2026-04-14',
    due: '2026-04-18',
    labels: ['egress', 'investigate'],
  },
  {
    id: 'SEC-5017',
    title: 'Threat brief: Scattered Spider TTP update',
    description:
      'New CISA advisory dropped on Scattered Spider with an updated help-desk social engineering playbook. Summarize the deltas and share in #threat-intel by EOW.',
    priority: 'P3',
    status: 'in-progress',
    assigneeId: 'u-rahul',
    reporter: 'Rahul Srinivasan',
    created: '2026-04-12',
    due: '2026-04-19',
    labels: ['threat-intel', 'brief'],
  },
  {
    id: 'SEC-5009',
    title: 'Access review: contractors Q2',
    description:
      'Quarterly review of all active contractor accounts. Pull the report from Okta, cross-check with HR active list, file expired-access tickets for stragglers.',
    priority: 'P3',
    status: 'in-progress',
    assigneeId: 'u-priya',
    reporter: 'Priya Menon',
    created: '2026-04-08',
    due: '2026-04-25',
    labels: ['access-review', 'compliance'],
  },
  {
    id: 'SEC-5007',
    title: 'SOC-2 evidence collection Q2',
    description:
      'Collect Q2 evidence artifacts for controls CC6.1, CC6.6, CC7.2. Upload to the Drata workspace and tag the auditor.',
    priority: 'P3',
    status: 'in-progress',
    assigneeId: 'u-dana',
    reporter: 'Drata',
    created: '2026-04-05',
    due: '2026-04-30',
    labels: ['compliance', 'soc2'],
  },
  {
    id: 'SEC-5004',
    title: 'Patch Tuesday rollout verification',
    description:
      'April Patch Tuesday rollout completed across the fleet. Verify compliance is above 95% in Intune, follow up with owners of the remaining hosts.',
    priority: 'P3',
    status: 'done',
    assigneeId: 'u-marcus',
    reporter: 'Marcus Webb',
    created: '2026-04-09',
    due: '2026-04-14',
    labels: ['patching', 'endpoint'],
  },
  {
    id: 'SEC-4998',
    title: 'Offboard access audit: March leavers',
    description:
      'Audit the 6 March leavers. Verify Okta, AWS, GitHub, and Notion access is fully revoked. Document findings and any latent access in the register.',
    priority: 'P4',
    status: 'done',
    assigneeId: 'u-dana',
    reporter: 'Dana Okafor',
    created: '2026-04-02',
    due: '2026-04-11',
    labels: ['offboarding', 'iam'],
  },
  {
    id: 'SEC-4995',
    title: 'Phishing triage: accounting@ (false-positive)',
    description:
      'Three users in accounting reported the same email. Turned out to be a legitimate vendor invoice with an unusual sender domain. Marked benign and whitelisted.',
    priority: 'P3',
    status: 'done',
    assigneeId: 'u-priya',
    reporter: 'accounting@meridian.com',
    created: '2026-04-03',
    due: '2026-04-04',
    labels: ['phishing', 'triage'],
  },
]
