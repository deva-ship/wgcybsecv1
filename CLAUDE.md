# Wayground SecOps Simulator — Project Reference

## What this is

A high-fidelity clickable mockup built for an internal product leadership demo. It simulates a fictional workplace — Meridian Financial — where a high school student works as a junior security analyst. The specific scenario is a Log4Shell (CVE-2021-44228) triage: 7 assets flagged Critical 10 overnight; the student's job is to figure out which are actually critical.

**Nothing is real.** No backend, no API calls, no saved state. All data is hardcoded in `src/data.ts`. Forms look fillable but don't save. Buttons navigate between screens.

The core demo moment is the **"quantum leap"**: the student learns to stop trusting raw scanner scores and start reasoning about actual business risk. Two assets (marketing-microsite and legacy-reporting-server) look Critical 10 on paper but are actually Low because of context the scanner doesn't see.

---

## Tech stack

- **Vite 6 + React 18 + TypeScript** (strict mode)
- **Tailwind CSS v3** — dark-mode-only, no `dark:` prefixes needed
- **lucide-react** for all icons
- **No routing library** — navigation is local React state in `App.tsx`
- **No backend** — all data hardcoded in `src/data.ts`

---

## How to run

```bash
npm install
npm run dev        # development server
npm run build      # TypeScript check + production build
```

---

## File structure

```
src/
  main.tsx                 # Vite entry
  App.tsx                  # Root: ViewState, copilotOpen state, renders Header + view + CopilotFab
  types.ts                 # All TypeScript interfaces
  data.ts                  # ALL hardcoded data (single source of truth)
  styles.ts                # Shared Tailwind class constants (S.card, S.tableRow, etc.)

  components/
    Header.tsx             # Fixed 2-row top bar (logo, ticket, skills, progress, due time)
    CopilotFab.tsx         # Pulsing pink FAB + slide-in sidebar with canned 4-message convo
    SeverityBadge.tsx      # Colored pill: Critical/High/Medium/Low/Info
    MonoText.tsx           # Inline span with font-mono (for CVE IDs, asset names, IPs)
    SkillChip.tsx          # Cyan skill tag pill
    ToolTile.tsx           # Dashboard tool card (icon + name + description + badge)

  views/
    WorkspaceHome.tsx      # Screen 1: Slack sidebar (Channels + DMs) + tool grid
    VulnDashboard.tsx      # Screen 2: Qualys-style table (19 findings: 7 Log4j + 12 noise)
    FindingDetail.tsx      # Screen 3: CVE detail, Mitigations banner, Threat Intel section
    AssetDetail.tsx        # Screen 4: CMDB record with highlighted change history
    RiskRegister.tsx       # Screen 5: 7 accordion entries, marketing-microsite pre-filled
    ShiftSummary.tsx       # Screen 6: Score, Quantum Leap callout, skill bars, next shift
    SiemView.tsx           # Screen 7: SIEM log search — query bar, alert banner, event histogram, event table
    CmdbView.tsx           # Screen 8: CMDB asset inventory — facet sidebar, searchable table (22 assets), navigable Log4Shell rows → AssetDetail
    IdentityView.tsx       # Screen 9: Identity Console — facet sidebar, searchable identity table (human users, service accounts, IAM roles, service principals), stale identity banner
```

---

## Navigation

Single discriminated union in `App.tsx`. No router.

```typescript
type ViewState =
  | { view: 'home' }
  | { view: 'vuln-dashboard' }
  | { view: 'finding-detail'; findingId: string }
  | { view: 'asset-detail'; assetId: string; fromFindingId: string | null }
  | { view: 'risk-register' }
  | { view: 'shift-summary' }
  | { view: 'siem' }
  | { view: 'cmdb' }
  | { view: 'identity' }
```

`navigate(vs: ViewState)` is passed as a prop to every view. `fromFindingId` on `asset-detail` enables the context-aware "Back to Finding" button.

Full demo flow: Home → VulnDashboard → FindingDetail → AssetDetail → back → RiskRegister → ShiftSummary.

The SIEM tile on WorkspaceHome navigates to `{ view: 'siem' }`. From SiemView, "View finding →" deep-links to `{ view: 'finding-detail', findingId: 'finding-core-banking' }`.

The CMDB tile navigates to `{ view: 'cmdb' }`. Navigable rows (the 7 Log4Shell assets) navigate to `{ view: 'asset-detail', assetId, fromFindingId: null }`.

The Identity tile navigates to `{ view: 'identity' }`. Rows are display-only (no drill-down).

---

## data.ts structure

Everything lives here. Key exports:

| Export | Contents |
|--------|----------|
| `TASK` | Task metadata (id, title, priority, dueTime, progress) |
| `ASSETS` | Array of 7 Asset records (core-banking, customer-portal, internal-wiki, marketing-microsite, legacy-reporting, payroll, dev-sandbox) |
| `LOG4J_FINDINGS` | 7 Log4Shell findings, all CVE-2021-44228, all scanner-rated Critical 10 |
| `NOISE_FINDINGS` | 12 real-CVE noise findings (CVE-2024-3400, CVE-2023-46604, etc.) for table realism |
| `FINDINGS` | `[...LOG4J_FINDINGS, ...NOISE_FINDINGS]` — full table dataset |
| `SOC_ALERTS_CHANNEL` | 2 VulnBot messages for #soc-alerts |
| `PRIYA_DM` | 2 DMs from Priya Menon (senior analyst mentor) |
| `COPILOT_MESSAGES` | 4-message canned AI copilot conversation (JNDI explainer + marketing-microsite reasoning) |
| `SKILL_MAP` | Before/after skill scores for shift summary |
| `SIEM_LOGS` | Array of `SiemEvent` records for SiemView — 12 alert events (LOG4J-JNDI-001) + background noise traffic |
| `TOOL_TILES` | 5 tool tile definitions for the home screen |
| `getAsset(id)` | Helper: find asset by id |
| `getFinding(id)` | Helper: find finding by id |

### The 7 assets and their ground truth

| Asset | Tier | Internet | Outbound | JNDI | True Risk | Why |
|-------|------|----------|----------|------|-----------|-----|
| core-banking-txn-svc | 1 | ✓ | ✓ | enabled | **Critical** | Active exploitation (12 attempts in SIEM) |
| customer-portal-web | 1 | ✓ | ✓ | enabled | **Critical** | 400k customer PII, no mitigations |
| internal-wiki-confluence | 3 | ✗ | ✓ | enabled | High | Internal only, lower blast radius |
| marketing-microsite | 4 | ✓ | ✓ | **disabled** | **Low** | `formatMsgNoLookups=true` since 2026-03-05 (CHG-3847) — breaks exploit chain |
| legacy-reporting-server | 3 | ✗ | **✗** | enabled | **Low** | No outbound internet — JNDI callback can't reach attacker infra |
| payroll-system | 2 | ✗ | ✓ | enabled | High | Employee PII, no mitigations |
| dev-test-sandbox-01 | 4 | ✗ | **✗** | enabled | Low | Synthetic data only, monthly rebuild |

The two **quantum leap** moments are marketing-microsite (config mitigation) and legacy-reporting-server (network isolation).

---

## Design system

**Aesthetic:** dark-mode SOC tool — Datadog/CrowdStrike/Grafana feel. Not ed-tech.

**Palette:**
- `slate-950` — page background
- `slate-900` — cards/panels
- `slate-800` — borders hover, table rows alt
- `slate-700` — borders default
- `slate-100` — primary text; `slate-300` — body; `slate-400/500` — secondary/muted
- `red-400/500` — Critical severity
- `orange-400` — High severity
- `yellow-400` — Medium severity
- `blue-400` — Low severity
- `emerald-400` — success / correct / mitigations detected
- `cyan-400` — links, interactive elements, active states
- `pink-500` — Wayground brand (logo only + copilot FAB)
- `amber-400/500` — Quantum Leap achievement callout

**Typography:**
- `font-sans` (Inter) — UI text
- `font-mono` (JetBrains Mono) — CVE IDs, asset names, IPs, timestamps, code

**Shared class constants** are in `src/styles.ts` as `S.card`, `S.tableRow`, `S.label`, `S.badge.red`, etc.

---

## Key content notes

### The "Quantum Leap" scenario
The whole demo is built around one lesson: scanners rate by version, analysts rate by context. Two assets demonstrate this:

1. **marketing-microsite** — scanner flags Critical 10 because Log4j 2.14.1 is present. But `formatMsgNoLookups=true` was applied on 2026-03-05 via CHG-3847. Without the JNDI lookup, the exploit chain breaks at step 3. True risk: Low.

2. **legacy-reporting-server** — scanner flags Critical 10. But it's been on an isolated network segment since 2019 (CHG-1204, `fin-reporting-isolated / 172.16.100.0/24`) with outbound internet disabled. Log4Shell requires an outbound JNDI callback. It can't make one. True risk: Low.

### Copilot conversation
The 4-message canned conversation in `COPILOT_MESSAGES` deliberately does NOT give the student the answer. Message 4 (Copilot's response to "should I downgrade marketing-microsite?") pushes back and asks the student to verify the mitigation themselves. This models the right AI collaboration pattern.

### Risk register pre-fill
`MARKETING_PREFILL` in `RiskRegister.tsx` contains the fully worked example for marketing-microsite. The atomic-parts template format is:
> "[asset] is protected by [control]. The gap of [vulnerability] creates [exposure] which could lead to [business consequence]."

---

## Build status

All passes complete:
- **Pass 1** — Scaffold, Header, CopilotFab, shared components, WorkspaceHome ✅
- **Pass 2** — VulnDashboard, FindingDetail, AssetDetail ✅
- **Pass 3** — RiskRegister, ShiftSummary ✅
- **Pass 4** — SiemView (SIEM log search screen) ✅
- **Pass 5** — CmdbView (asset inventory), IdentityView (identity console) ✅

### SiemView details
- Left sidebar: Saved Searches (7 entries incl. 3 cloud-audit searches: Suspicious IAM Activity, Cross-Account Role Assumptions, S3 Bucket Policy Changes) + Detection Rules panel
- Main area: Splunk-style query bar (`index=prod source="core-banking-txn-svc" earliest=-24h | search "${jndi"`) · alert banner for LOG4J-JNDI-001 · 24-bar hourly event histogram (baseline ~8–38 events/hr in `slate-600`; attack window 23:00–04:00 spikes to 289–445 in `red-500`) · event table with columns TIMESTAMP / RULE / SOURCE IP / METHOD / ENDPOINT / PAYLOAD / ACTION
- "View finding →" button deep-links to `finding-core-banking`
- All histogram + event data is hardcoded in `data.ts` as `SIEM_LOGS`

### CmdbView details
- Left sidebar: facet filters (Environment, Asset Type, Business Criticality, Cloud Provider, Compliance Scope) with realistic counts
- Main area: searchable asset table with 22 rows (7 navigable Log4Shell assets + 15 depth assets) · columns: finding dot / Asset Name / Type / Environment / Criticality / Owner / Exposure / Last Updated
- Clicking a navigable row (any of the 7 Log4Shell assets) navigates to AssetDetail; non-navigable rows are display-only
- Live search filters by name, type, and owner

### IdentityView details
- Left sidebar: facet filters (Identity Type, Directory, Privilege Level, Status, MFA Status) with realistic counts
- Main area: stale identity alert banner · searchable identity table (19 rows across human users, service accounts, IAM roles, service principals) · columns: Identity / Type / Directory / Privilege / Last Active / MFA / Status
- Stale identities (inactive >90d) are highlighted with an orange left border; `Stale Nd` status pill
- Live search filters by identity, type, directory, and privilege
- Rows are display-only (no drill-down)

---

## Possible follow-up work

- **Keyboard navigation** on the findings table (arrow keys to move between rows)
- **Print/export view** for the risk register
- **Responsive layout** — currently optimized for ~1400px+ desktop (SOC workstation)
- **Animated transitions** between views (currently instant swap)
